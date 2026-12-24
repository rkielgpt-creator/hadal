#!/usr/bin/env python3
"""mkjudge.py utmos.pt out.onnx   A naturalness judge for takes: UTMOS22-strong (MIT, github.com/tarepan/SpeechMOS), a network trained on listeners'
marks for synthetic speech. Rebuilt here in ONNX from its weights, so no PyTorch is needed. The checkpoint is read by a loader that knows
only tensors: nothing inside it can run. A measuring tool, never shipped."""
import collections, io, pickle, sys, zipfile
import numpy as np, onnx
from onnx import helper as h, numpy_helper as nh, TensorProto as T


def load(path):
    z = zipfile.ZipFile(path); root = [n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
    kinds = {'FloatStorage': np.float32, 'HalfStorage': np.float16, 'LongStorage': np.int64, 'DoubleStorage': np.float64}

    def rebuild(st, off, size, stride, *a):
        d = np.frombuffer(z.read(root + 'data/' + st[1]), st[0]); return np.array(np.lib.stride_tricks.as_strided(d[off:], size, [s * d.itemsize for s in stride]))

    class U(pickle.Unpickler):
        def find_class(self, m, n):
            if (m, n) == ('torch._utils', '_rebuild_tensor_v2'): return rebuild
            if (m, n) == ('torch._utils', '_rebuild_parameter'): return lambda d, *a: d
            if m == 'torch' and n in kinds: return kinds[n]
            if (m, n) == ('collections', 'OrderedDict'): return collections.OrderedDict
            raise pickle.UnpicklingError(f'refused {m}.{n}')

        def persistent_load(self, p): return p[1], p[2]
    return U(io.BytesIO(z.read(root + 'data.pkl'))).load()


def build(W, out):
    N, I, c = [], [], [0]

    def k(x, name=None):
        name = name or f'k{len(I)}'; I.append(nh.from_array(np.ascontiguousarray(x), name)); return name

    def op(t, *i, n=1, **a):
        c[0] += 1; o = [f'{t}{c[0]}_{j}' for j in range(n)]; N.append(h.make_node(t, list(i), o, **a)); return o[0] if n == 1 else o
    lin = lambda x, p: op('Add', op('MatMul', x, k(W[p + '.weight'].T)), k(W[p + '.bias']))
    ln = lambda x, p: op('LayerNormalization', x, k(W[p + '.weight']), k(W[p + '.bias']), axis=-1, epsilon=1e-5)
    x = op('Unsqueeze', 'wave', k(np.array([1])))
    for i, (kn, s) in enumerate([(10, 5), (3, 2), (3, 2), (3, 2), (3, 2), (2, 2), (2, 2)]):
        p = f'wav2vec2.feature_extractor.conv_layers.{i}.'; x = op('Conv', x, k(W[p + '0.weight']), kernel_shape=[kn], strides=[s])
        if i == 0: x = op('InstanceNormalization', x, k(W[p + '2.weight']), k(W[p + '2.bias']), epsilon=1e-5)
        x = op('Gelu', x)
    x = lin(ln(op('Transpose', x, perm=[0, 2, 1]), 'wav2vec2.layer_norm'), 'wav2vec2.post_extract_proj')
    e = 'wav2vec2.encoder.'; v, g = W[e + 'pos_conv.0.weight_v'], W[e + 'pos_conv.0.weight_g']; w = v * g / np.sqrt((v ** 2).sum((0, 1), keepdims=True))
    y = op('Conv', op('Transpose', x, perm=[0, 2, 1]), k(w.astype(np.float32)), k(W[e + 'pos_conv.0.bias']), kernel_shape=[128], pads=[64, 64], group=16)
    y = op('Gelu', op('Slice', y, k(np.array([0])), k(np.array([-1])), k(np.array([2])))); x = ln(op('Add', x, op('Transpose', y, perm=[0, 2, 1])), e + 'layer_norm')
    split = k(np.array([0, -1, 12, 64])); back = k(np.array([0, -1, 768])); sc = k(np.array(8, np.float32))
    for i in range(12):
        p = f'{e}layers.{i}.'; q, ky, va = (op('Reshape', lin(x, p + 'self_attn.' + a), split) for a in ('q_proj', 'k_proj', 'v_proj'))
        a = op('Softmax', op('Div', op('MatMul', op('Transpose', q, perm=[0, 2, 1, 3]), op('Transpose', ky, perm=[0, 2, 3, 1])), sc), axis=-1)
        o = lin(op('Reshape', op('Transpose', op('MatMul', a, op('Transpose', va, perm=[0, 2, 1, 3])), perm=[0, 2, 1, 3]), back), p + 'self_attn.out_proj')
        x = ln(op('Add', x, o), p + 'self_attn_layer_norm'); x = ln(op('Add', x, lin(op('Gelu', lin(x, p + 'fc1')), p + 'fc2')), p + 'final_layer_norm')
    shp = op('Shape', x); n = op('Slice', shp, k(np.array([1])), k(np.array([2]))); ex = lambda e: op('Expand', op('Unsqueeze', k(W[e]), k(np.array([0]))), op('Concat', k(np.array([1])), n, k(np.array([128])), axis=0))
    x = op('Transpose', op('Concat', x, ex('domain_emb'), ex('judge_emb'), axis=2), perm=[1, 0, 2])
    H = 512; r = lambda a: np.concatenate([a[0:H], a[3 * H:4 * H], a[H:2 * H], a[2 * H:3 * H]])  # torch keeps gates as i f c o, onnx as i o f c
    g = lambda n: np.stack([r(W[f'blstm.{n}_l0']), r(W[f'blstm.{n}_l0_reverse'])]); B = np.concatenate([g('bias_ih'), g('bias_hh')], 1)
    y = op('LSTM', x, k(g('weight_ih')), k(g('weight_hh')), k(B), hidden_size=H, direction='bidirectional'); y = op('Reshape', op('Transpose', y, perm=[2, 0, 1, 3]), k(np.array([1, -1, 2 * H])))
    s = op('ReduceMean', lin(op('Relu', lin(y, 'projection.0')), 'projection.2'), k(np.array([1, 2])), keepdims=0); N.append(h.make_node('Add', [op('Mul', s, k(np.array(2, np.float32))), k(np.array(3, np.float32))], ['mark']))
    gr = h.make_graph(N, 'utmos', [h.make_tensor_value_info('wave', T.FLOAT, [1, 'T'])], [h.make_tensor_value_info('mark', T.FLOAT, None)], I)
    m = h.make_model(gr, opset_imports=[h.make_opsetid('', 20)]); m.ir_version = 9; onnx.save(m, out)


if __name__ == '__main__': build(load(sys.argv[1]), sys.argv[2]); print('wrote', sys.argv[2])

;; Rebuild or check the embedded module with tools/cloth.py.
;; One page of scratch shared by successive sheets. Positions begin at
;; address zero. Threads follow them in 20-byte records {i, j, length, wa,
;; wb}. i and j are byte offsets. Match JS Number operations exactly and
;; round to binary32 only at the six stores, after each thread is relaxed.
(module
  (memory (export "memory") 1 1)
  (func (export "solve") (param $edge i32) (param $end i32)
    (local $i i32) (local $j i32)
    (local $ix f64) (local $iy f64) (local $iz f64)
    (local $jx f64) (local $jy f64) (local $jz f64)
    (local $dx f64) (local $dy f64) (local $dz f64)
    (local $d f64) (local $f f64) (local $fi f64) (local $fj f64)
    (loop $next
      (local.set $i (i32.load (local.get $edge)))
      (local.set $j (i32.load offset=4 (local.get $edge)))
      (local.set $ix (f64.promote_f32 (f32.load (local.get $i))))
      (local.set $iy (f64.promote_f32 (f32.load offset=4 (local.get $i))))
      (local.set $iz (f64.promote_f32 (f32.load offset=8 (local.get $i))))
      (local.set $jx (f64.promote_f32 (f32.load (local.get $j))))
      (local.set $jy (f64.promote_f32 (f32.load offset=4 (local.get $j))))
      (local.set $jz (f64.promote_f32 (f32.load offset=8 (local.get $j))))
      (local.set $dx (f64.sub (local.get $jx) (local.get $ix)))
      (local.set $dy (f64.sub (local.get $jy) (local.get $iy)))
      (local.set $dz (f64.sub (local.get $jz) (local.get $iz)))
      (local.set $d (f64.add (f64.sqrt
        (f64.add (f64.add (f64.mul (local.get $dx) (local.get $dx))
                          (f64.mul (local.get $dy) (local.get $dy)))
                 (f64.mul (local.get $dz) (local.get $dz)))) (f64.const 1e-9)))
      (local.set $f (f64.div
        (f64.sub (local.get $d) (f64.promote_f32 (f32.load offset=8 (local.get $edge)))) (local.get $d)))
      (local.set $fi (f64.mul (local.get $f) (f64.promote_f32 (f32.load offset=12 (local.get $edge)))))
      (local.set $fj (f64.mul (local.get $f) (f64.promote_f32 (f32.load offset=16 (local.get $edge)))))
      (f32.store (local.get $i)
        (f32.demote_f64 (f64.add (local.get $ix) (f64.mul (local.get $dx) (local.get $fi)))))
      (f32.store offset=4 (local.get $i)
        (f32.demote_f64 (f64.add (local.get $iy) (f64.mul (local.get $dy) (local.get $fi)))))
      (f32.store offset=8 (local.get $i)
        (f32.demote_f64 (f64.add (local.get $iz) (f64.mul (local.get $dz) (local.get $fi)))))
      (f32.store (local.get $j)
        (f32.demote_f64 (f64.sub (local.get $jx) (f64.mul (local.get $dx) (local.get $fj)))))
      (f32.store offset=4 (local.get $j)
        (f32.demote_f64 (f64.sub (local.get $jy) (f64.mul (local.get $dy) (local.get $fj)))))
      (f32.store offset=8 (local.get $j)
        (f32.demote_f64 (f64.sub (local.get $jz) (f64.mul (local.get $dz) (local.get $fj)))))
      (local.set $edge (i32.add (local.get $edge) (i32.const 20)))
      (br_if $next (i32.lt_u (local.get $edge) (local.get $end))))))

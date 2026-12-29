


const GEN_FILES = /(^|\/)(core\/(math|registry)|gen\/(?!host)[\w-]+|regions\/[\w-]+|rooms\/[\w-]+|climes\/[\w-]+)(\.js)?($|\?)/;
const Gen = {
  w: null,
  up: null,
  ask: new Map(),
  n: 0,
  told: new Map(),
  start() {
    return this.up || (this.up = this.hire().catch(e => (console.warn('ground is built without a worker: ' + (e.message || e)), null)));
  },
  async hire() {
    if (typeof Worker !== 'function' || window.NO_WORKER) return null;
    const files = [];
    for (const s of document.scripts) {
      const name = s.dataset.js || s.getAttribute('src') || '';
      if (GEN_FILES.test(name)) files.push([name, s.src]);
    }
    if (!files.length) return null;
    const texts = await Promise.all(
      files.map(([n, src], i) =>
        src
          ? fetch(src).then(r => (r.ok ? r.text() : Promise.reject(new Error(n + ' ' + r.status))))
          : [...document.scripts].find(s => s.dataset.js === n).textContent,
      ),
    );
    const code = [GEN_STUBS];

    files.forEach(([n], i) =>
      code.push(
        'try{' +
          texts[i]
            .replace(/^(const|let) /gm, 'var ')
            .replace(/^class (\w+)/gm, 'var $1 = class $1')
            .replace(/^(async )?function(\*?) (\w+)/gm, 'var $3 = $1function$2 $3') +
          '\n}catch(e){BAD.push(' +
          JSON.stringify(n) +
          '+": "+e)}',
      ),
    );
    code.push('genServe(self);');
    const url = URL.createObjectURL(new Blob([code.join('\n')], { type: 'text/javascript' }));
    let w;
    try {
      w = new Worker(url);
    } catch (e) {
      URL.revokeObjectURL(url);
      throw e;
    }
    return new Promise((ok, no) => {
      const late = setTimeout(() => {
        w.terminate();
        URL.revokeObjectURL(url);
        no(new Error('no answer'));
      }, 20000);
      w.onerror = e => {
        clearTimeout(late);
        URL.revokeObjectURL(url);
        w.terminate();
        no(new Error(e.message || 'worker failed'));
        this.lost();
      };
      w.onmessage = e => {
        if (e.data.ready) {
          clearTimeout(late);
          URL.revokeObjectURL(url);
          for (const b of e.data.bad) console.warn('in the ground worker, ' + b);
          this.w = w;
          return ok(w);
        }
        const a = this.ask.get(e.data.n);
        if (!a) return;
        this.ask.delete(e.data.n);
        e.data.err ? a.no(new Error(e.data.err)) : a.ok(e.data.r);
      };
    });
  },
  lost() {
    this.w = null;
    this.up = Promise.resolve(null);
    for (const a of this.ask.values()) a.no(new Error('worker lost'));
    this.ask.clear();
    this.told.clear();
  },
  send(m, move) {
    return new Promise((ok, no) => {
      m.n = ++this.n;
      this.ask.set(m.n, { ok, no });
      try {
        this.w.postMessage(m, move || []);
      } catch (e) {
        this.ask.delete(m.n);
        no(e);
      }
    });
  },

  brief(realm) {
    let t = this.told.get(realm);
    if (!t) {
      this.told.set(realm, (t = { key: ++this.n, count: 0 }));
      this.w.postMessage({
        op: 'realm',
        key: t.key,
        id: realm.id,
        seed: realm.seed,
        slots: realm.slots,
        v: realm.v,
        lay: realm.v === 2 ? Country.pack(realm.lay) : undefined,
        lone: realm.lone,
        base: realm.baseField,
        sizes: MESH_BOX,
      });
    }
    if (realm.v === 2) {
      if (t.count < realm.forms.length) {
        this.w.postMessage({ op: 'nodes', key: t.key, forms: realm.forms.slice(t.count).map(f => f.rec) });
        t.count = realm.forms.length;
      }
    } else if (t.count < realm.nodes.length) {
      this.w.postMessage({ op: 'nodes', key: t.key, nodes: realm.records(t.count) });
      t.count = realm.nodes.length;
    }
    return t.key;
  },
  forget(realm) {
    const t = this.told.get(realm);
    if (t && this.w) this.w.postMessage({ op: 'forget', key: t.key });
    this.told.delete(realm);


    realm.sites = realm.baseSite = realm.baseField = null;
  },

  *whileCurrent(g, current) {
    while (current()) {
      const r = g.next();
      if (r.done) return r.value;
      yield;
    }
  },

  async build(realm, id, current = () => true) {
    await this.start();
    if (!current()) return;
    if (this.w)
      try {
        return await this.send({ op: 'build', key: this.brief(realm), id });
      } catch (e) {
        console.warn('worker could not build ' + id + ': ' + e.message);
      }
    const r = await Work.add(this.whileCurrent(buildNode(realm, id), current), 0);
    if (!r) return;
    delete r.lat;
    delete r.puts;
    return r;
  },

  async far(realm, cell, current) {
    await this.start();
    if (!current()) return;
    if (this.w)
      try {
        return await this.send({ op: 'far', key: this.brief(realm), cell });
      } catch (e) {
        if (!current()) return;
      }
    return Work.add(this.whileCurrent(farLand(realm, cell), current), 1);
  },
  async air(cx, cz, depth, posts, order, current, y0, plates) {
    await this.start();
    if (!current()) return;


    let top = skyFloor(depth);
    if (this.w)
      try {
        return await this.send({ op: 'air', cx, cz, posts, top, y0, plates }, [top.buffer]);
      } catch (e) {
        if (!current()) return;
        console.warn('worker could not see the sky: ' + e.message);
        if (!top.byteLength) top = skyFloor(depth);
      }
    return Work.add(this.whileCurrent(skyVolume(cx, cz, top, posts, y0, plates), current), order);
  },
};

const GEN_STUBS = `var window=self,BAD=[];(()=>{const s=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='length'?0:k===Symbol.iterator?function*(){}:s,apply:()=>s,construct:()=>s,set:()=>true,has:()=>false});
for(const n of ['document','G','R','FX','UI','Snd','Save','Story','World','Assets','Input','Voice','Life','Hooks','Growth','Debris','Wounds','Impact','Work','Files','gl','matchMedia','addEventListener2','localStorage'])try{self[n]=s}catch(e){}})();`;

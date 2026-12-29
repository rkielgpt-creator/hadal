// ───────────────────────── where the generator runs: in a worker when it can, otherwise in slices on the main thread ─────────────────────────
const Gen = {
  // builds one node of a realm; resolves with what buildNode returns
  build(realm, id) {
    return Work.add(buildNode(realm, id), 0);
  },
};

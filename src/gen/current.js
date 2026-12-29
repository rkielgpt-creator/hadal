// The ancient seabed lies beneath the individual rooms. A long, crooked tide
// channel and its feeder gullies run through a whole region in world coordinates.
// Sample from the region seed alone, so an unopened neighbour need never be known.
class Current {
  constructor(realm) {
    const r = new Chance(gmix(realm.seed, gname(realm.id)));
    this.dx = r.rnd(-500, 500);
    this.dz = r.rnd(-500, 500);
    const a = r.rnd(-0.66, 0.66) + realm.axis;
    this.co = cos(a);
    this.si = sin(a);
    this.width = r.rnd(0.83, 1.22);
    this.swell = realm.id === 'parish' ? 0.55 : realm.id === 'kelp' ? 0.8 : 1;
  }
  sample(x, z) {
    const u = (x * this.co - z * this.si) * 0.025 + this.dx,
      v = (x * this.si + z * this.co) * 0.017 + this.dz,
      bend = gnoise(u * 0.73, v * 1.22) * 0.76,
      across = u + bend,
      strait = abs(gnoise(across, v * 0.52)),
      feeder = abs(gnoise(across * 2.3 + 7, v * 1.7 + 5));
    this.bed = (1 - smooth(0, 0.21 * this.width, strait)) * 0.76 +
      (1 - smooth(0, 0.12, feeder)) * 0.24;
    this.shelf = gnoise(u * 0.57 + 17, v * 0.83 + 10);
    this.ripple = sin((across * 1.8 + v * 0.34 + feeder * 0.13) * 64);
  }
}

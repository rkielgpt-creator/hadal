import f from '/home/user/hadal/tools/baker/models/env_forest.mjs';
export default async () => Object.fromEntries(Object.entries(await f()).map(([k, m]) => ['x_' + k, m]));

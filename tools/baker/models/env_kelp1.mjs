// The first scenery of the Long Kelp, near by as it always was. Far off its lamps and floats stay lit now, its lines are whole and its paint does not blur (far.mjs)
import { again } from '../far.mjs';
export default () =>
  again('env_kelp', {
    7: 'kel_urchins',
    8: 'kel_mat kel_litter',
    9: 'kel_palm kel_fern kel_rounds kel_things kel_turf',
    10: 'kel_creel',
    11: 'kel_bullb kel_lamp kel_stump kel_trestle',
    12: 'kel_coracle kel_tally kel_crust',
    13: 'kel_ladder kel_boulder kel_bull kel_withy kel_shroud kel_sling kel_rack',
    14: 'kel_line kel_log',
    15: 'kel_washing',
    16: 'kel_rootwall kel_curtain kel_kiln',
    18: 'kel_standb kel_trunkb',
    20: 'kel_stand kel_gate kel_coracles kel_fist',
    22: 'kel_trunk',
    30: 'kel_spire kel_hollow',
    40: 'kel_canopy kel_ropewalk kel_tower kel_twolight',
  }, { kel_lamp: { far: 600 }, kel_rounds: { mid: 0 } });

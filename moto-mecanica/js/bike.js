import { BIKE } from './parts.js';
import * as CRF from './bike-crf.js';
import * as CB from './bike-cb.js';
import * as R450 from './bike-r450.js';
import * as R12 from './bike-r12.js';
import * as KTM from './bike-ktm.js';
import * as CG from './bike-cg.js';
import * as KAN from './bike-kan.js';
export const { buildBike, pose, RATIO, PRIMARY } = { crf: CRF, cb: CB, r450: R450, r12: R12, ktm: KTM, cg: CG, kan: KAN }[BIKE];

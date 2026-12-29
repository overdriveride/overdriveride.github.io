import { BIKE } from './parts.js';
import * as CRF from './bike-crf.js';
import * as CB from './bike-cb.js';
import * as R450 from './bike-r450.js';
export const { buildBike, pose, RATIO, PRIMARY } = { crf: CRF, cb: CB, r450: R450 }[BIKE];

import { BIKE } from './parts.js';
import * as CRF from './bike-crf.js';
import * as CB from './bike-cb.js';
export const { buildBike, pose, RATIO, PRIMARY } = BIKE === 'cb' ? CB : CRF;

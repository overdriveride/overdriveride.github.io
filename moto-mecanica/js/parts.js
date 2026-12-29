// Chooses the bike. Each bike has its own catalogue (parts-*.js), its own 3D model (bike-*.js) and its own saved game.
import * as CRF from './parts-crf.js';
import * as CB from './parts-cb.js';
export { TOOLS } from './parts-crf.js';
export const BIKES = { crf: { name: 'CRF 300F', note: 'Trail bike, one cylinder, 294 cc' }, cb: { name: 'CB 500X', note: 'Road bike of 2014, two cylinders, 471 cc' } };
const ask = () => { try { const q = new URLSearchParams(location.search).get('moto'); if (BIKES[q]) return q; const s = localStorage.getItem('moto300.bike'); if (BIKES[s]) return s; } catch { } return 'crf'; };
export const BIKE = globalThis.MOTO_BIKE || ask(), MOD = BIKE === 'cb' ? CB : CRF;
export const { GROUPS, PARTS, ADJ, SPEC } = MOD, BY = Object.fromEntries(PARTS.map(q => [q.id, q]));
// Parts that block a later refit: X must be on before Y (Y covers X).
export const UNDER = Object.fromEntries(PARTS.map(q => [q.id, []])); for (const q of PARTS) for (const n of q.need) { if (!UNDER[n]) throw Error(q.id + ' needs unknown ' + n); UNDER[n].push(q.id); }

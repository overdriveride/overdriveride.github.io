// Chooses the bike. Each bike has its own catalogue (parts-*.js), its own 3D model (bike-*.js) and its own saved game.
import * as CRF from './parts-crf.js';
import * as CB from './parts-cb.js';
import * as R450 from './parts-r450.js';
import * as R12 from './parts-r12.js';
import * as KTM from './parts-ktm.js';
import * as CG from './parts-cg.js';
import * as KAN from './parts-kan.js';
import * as YZ from './parts-yz.js';
import * as TOR from './parts-tor.js';
import * as SHI from './parts-shi.js';
import * as HORN from './parts-horn.js';
import * as C45 from './parts-c45.js';
import * as SXT from './parts-sxt.js';
import * as KOM from './parts-kom.js';
import * as V12 from './parts-v12.js';
import * as UP from './parts-up.js';
import { civ } from './parts-civ.js';
import { car, CARS } from './parts-car.js';
import { van } from './parts-mas.js';
export { TOOLS } from './parts-crf.js';
export const BIKES = { crf: { name: 'CRF 300F', note: 'Trail bike, one cylinder, 294 cc' }, horn: { name: 'CB 1000 Hornet', note: 'Honda road bike of 2026, four cylinders, 1000 cc, 147 cv' }, mas: { name: 'Renault Master', note: 'Whole van: white Renault Master Minibus of 2006, 16 seats, 2.5 turbo diesel, 115 cv' }, upc: { name: 'VW up! TSI', note: 'Whole car: silver Volkswagen up! of 2018, turbo, 105 cv, manual' }, n15: { name: 'Civic 2018 1.5 Turbo', note: 'Whole car: black Honda Civic Touring of 2018, turbo, 173 cv, CVT gearbox' }, n20: { name: 'Civic 2017 2.0', note: 'Whole car: black Honda Civic of 2017, 155 cv, CVT gearbox' }, m20: { name: 'Civic 2016 2.0', note: 'Whole car: Honda Civic of 2014 to 2016, 155 cv, automatic' }, m18: { name: 'Civic 2016 1.8', note: 'Whole car: Honda Civic of 2014 to 2016, 140 cv, manual' }, c20: { name: 'Motor Civic 2.0', note: 'Only the engine: Honda Civic 2016, i-VTEC, four cylinders, 1997 cc, 155 cv' }, c18: { name: 'Motor Civic 1.8', note: 'Only the engine: Honda Civic 2016, i-VTEC, four cylinders, 1799 cc, 140 cv' }, c15: { name: 'Motor Civic 1.5 Turbo', note: 'Only the engine: Honda Civic Touring, four cylinders, turbo, 1498 cc, 173 cv' }, up: { name: 'Motor up! TSI', note: 'Only the engine: Volkswagen up! TSI, three cylinders, turbo, 999 cc, 105 cv' }, v12: { name: 'Motor Ferrari V12', note: 'Only the engine: Ferrari 812 Superfast of 2017, twelve cylinders, 6496 cc, 800 cv' }, kom: { name: 'Motor Kombi 1600', note: 'Only the engine: Volkswagen of 1986, four flat cylinders, 1584 cc, air-cooled' }, sxt: { name: 'Agrale SXT 16.5', note: 'Agrale trail bike of 1985, two-stroke, 125 cc, water-cooled, kick start' }, c45: { name: 'CB 450 TR', note: 'Honda road bike of 1986, two cylinders, 447 cc, two carburettors' }, tor: { name: 'XR 250 Tornado', note: 'Honda trail bike of 2008, one cylinder, 249 cc, carburettor' }, shi: { name: 'SHI 175', note: 'Shineray trail bike, one cylinder, 173.6 cc, carburettor' }, r12: { name: 'CRF 450R 2012', note: 'Motocross bike of 2012, one cylinder, 449 cc, one muffler' }, r450: { name: 'CRF 450R 2014', note: 'Motocross bike of 2014, one cylinder, 449 cc, kick start' }, ktm: { name: 'KTM 350 EXC-F', note: 'Enduro bike of 2026, one cylinder, 350 cc, electric start' }, cg: { name: 'CG 160 Titan', note: 'Street bike of 2026, one cylinder, 163 cc, air-cooled' }, kan: { name: 'Kansas 150', note: 'Dafra custom of 2008, one cylinder, 150 cc, carburettor' }, yz: { name: 'YZ 125 1998', note: 'Yamaha motocross bike of 1998, two-stroke, 124 cc, kick start' }, cb: { name: 'CB 500X', note: 'Road bike of 2014, two cylinders, 471 cc' } };
const ask = () => { try { const q = new URLSearchParams(location.search).get('moto'); if (BIKES[q]) return q; const s = localStorage.getItem('moto300.bike'); if (BIKES[s]) return s; } catch { } return 'crf'; };
export const BIKE = globalThis.MOTO_BIKE || ask(), MOD = { crf: CRF, cb: CB, r450: R450, r12: R12, ktm: KTM, cg: CG, kan: KAN, yz: YZ, tor: TOR, shi: SHI, horn: HORN, c45: C45, sxt: SXT, kom: KOM, v12: V12, up: UP }[BIKE] || (BIKE === 'mas' ? van() : CARS[BIKE] ? car(BIKE) : civ(BIKE));
export const { GROUPS, PARTS, ADJ, SPEC } = MOD, BY = Object.fromEntries(PARTS.map(q => [q.id, q]));
// Parts that block a later refit: X must be on before Y (Y covers X).
export const UNDER = Object.fromEntries(PARTS.map(q => [q.id, []])); for (const q of PARTS) for (const n of q.need) { if (!UNDER[n]) throw Error(q.id + ' needs unknown ' + n); UNDER[n].push(q.id); }

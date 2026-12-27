// The challenge of the day, and the links that carry a friend's ghost. Nothing is sent anywhere: the whole ride is in the link. No drawing here.
import { ROUTES } from './track.js';
import { BIKES } from './bikes.js';
export const HOME = 'https://overdriveride.github.io/mare-alta/';
const PLACES = ['serra', 'cidade', 'ponte'], pad = n => String(n).padStart(2, '0');
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hash = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return (Math.imul(h, 2246822507) ^ h >>> 13) >>> 0; };
const number = date => Math.round(Date.parse(date + 'T00:00:00Z') / 864e5);
export const before = (a, b) => number(b) - number(a);
// the same for everybody: the places take turns, the traffic comes from the date
export const dayOf = date => ({ date, place: PLACES[((number(date) % 3) + 3) % 3], level: 1, seed: hash('mare ' + date) % 1e9 + 1, bike: 'hero' });
// a ride in two bytes a second: 7 bits for the metres since the last second, 6 for the place across the road, 3 for the height
const STEP = .75, WIDE = 13.5, LONGEST = 900;
export function encode(o) {
  const b = []; let s = 0; for (let i = 0; i < o.log.length; i += 4) { const [S, l, y] = o.log[i], d = Math.min(127, Math.max(0, Math.round((S - s) / STEP))), L = Math.min(63, Math.max(0, Math.round((l + WIDE) / WIDE / 2 * 63))), n = d << 9 | L << 3 | Math.min(7, Math.max(0, Math.round(y))); s += d * STEP; b.push(n >> 8, n & 255); }
  return `#desafio=1.${o.place}.${o.level}.${o.bike}.${Math.round(+o.time.toFixed(1) * 10)}.${o.seed}.${o.date || 0}.${btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')}`;
}
// a link may come from anybody: whatever does not fit is no challenge at all
export function decode(text) {
  const m = /^#desafio=1\.(serra|cidade|ponte)\.([012])\.([a-z]{1,8})\.(\d{3,5})\.(\d{1,10})\.(0|\d{4}-\d\d-\d\d)\.([\w-]{40,2400})$/.exec(text || ''); if (!m || !BIKES.some(b => b.id === m[3])) return null;
  try {
    const raw = atob(m[7].replace(/-/g, '+').replace(/_/g, '/')), n = raw.length >> 1, a = []; let s = 0; if (n > LONGEST || n < 20) return null;
    for (let i = 0; i < n; i++) { const v = raw.charCodeAt(i * 2) << 8 | raw.charCodeAt(i * 2 + 1); s += (v >> 9) * STEP; a.push([s, (v >> 3 & 63) / 63 * WIDE * 2 - WIDE, v & 7]); }
    const time = m[4] / 10, total = ROUTES[m[1]].total; if (s < total - 700 || s > total + 200 || Math.abs(time - n) > 3) return null; const date = m[6] === '0' ? null : m[6], day = date && dayOf(date); if (date && (Number.isNaN(number(date)) || day.place !== m[1] || String(day.seed) !== m[5] || day.level !== +m[2])) return null;
    // smooth again: four points a second, leaning into each change of lane
    const log = [], at = i => a[Math.min(n - 1, Math.max(0, i))]; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) { const t = k / 4, c = j => { const p = at(i - 1)[j], q = at(i)[j], r = at(i + 1)[j], u = at(i + 2)[j]; return q + .5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - u + t * (3 * (q - r) + u - p))); }; log.push([c(0), c(1), Math.max(0, c(2)), 0, 0]); }
    log.forEach((r, i) => { const v = (log[Math.min(log.length - 1, i + 1)][1] - log[Math.max(0, i - 1)][1]) * 2; r[3] = Math.min(.7, Math.max(-.7, v * .09)); }); log.push(at(n - 1).concat(0, 0));
    return { place: m[1], level: +m[2], bike: m[3], time, seed: +m[5], date, log };
  } catch { return null; }
}

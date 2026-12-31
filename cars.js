// Which cars spell each year: mostly G-Wagon and Fronx. [model, body type, paint colour]
const PAINTS = { g63: ['#0b0c0e', '#b9bec6', '#14161a', '#8f0f18', '#d9dadb', '#101c38'], fronx: ['#c3c8cf', '#101f3f', '#e2e3e4', '#3a3e44', '#9a121b', '#0d0e10'], ix: ['#101c38', '#8d949c'], eqs: ['#0c0d0f', '#aab0b6'], ex30: ['#8b9299', '#d9dadb'], niro: ['#17325e', '#c3c8cf'], a8: ['#0f1830', '#a4aab2'], lc500: ['#8f0f18', '#1a1c20'], grgt: ['#a5121b', '#d2d4d6', '#16181c'], safari: ['#132741', '#d9dadb', '#2a2c30'] };
const line = (n, set) => { const out = [], left = set.map(s => [...s]), used = {}; for (let i = 0; i < n; i++) { left.sort((a, b) => b[1] / b[2] - a[1] / a[2]); const s = left.find(s => s[1] > 0 && (!out.length || s[0] !== out[out.length - 1][0])) || left.find(s => s[1] > 0); s[1]--; const k = used[s[0]] = (used[s[0]] ?? -1) + 1; out.push([s[0], 'car', PAINTS[s[0]][k % PAINTS[s[0]].length]]); } return out; };
const mix = o => Object.entries(o).map(([k, n]) => [k, n, n]);
const CARS = { 2026: line(35, mix({ g63: 11, fronx: 11, niro: 3, ix: 3, a8: 3, lc500: 2, eqs: 2 })), 2027: line(31, mix({ g63: 10, fronx: 10, grgt: 5, safari: 4, ex30: 2 })) };
// Length and width in metres, used to plan the drives
const SIZES = { g63: [4.87, 2.1], fronx: [4, 1.9], ix: [4.95, 2.15], eqs: [5.22, 2.1], ex30: [4.23, 1.95], niro: [4.36, 2], a8: [5.17, 2.1], lc500: [4.77, 2], grgt: [4.82, 2.15], safari: [4.66, 2] };
const specOf = q => ({ L: SIZES[q[0]][0], W: SIZES[q[0]][1] });
if (typeof module !== 'undefined') module.exports = { CARS, specOf };

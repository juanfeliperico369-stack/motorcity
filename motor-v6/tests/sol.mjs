/* Motor City 6.4.0 · el sol según la hora (render/sol.js), sin navegador. node motor-v6/tests/sol.mjs */
import { posicionSol, masaDeAire, perfilDeHora } from '../src/render/sol.js';
let ok = 0, mal = 0; const prueba = (n, c) => { if (c) ok++; else { mal++; console.error('✗ ' + n); } };
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* equinoccio (día 80) en el ecuador: a mediodía el sol está casi en el cenit; a las 6 y a las 18, en el horizonte */
prueba('equinoccio, ecuador, mediodía', posicionSol({ hora: 12, dia: 80, latitud: 0 }).elevacion > 88);
prueba('equinoccio, 6 de la mañana en el horizonte', cerca(posicionSol({ hora: 6, dia: 80, latitud: 0 }).elevacion, 0, 1.5));
prueba('de mañana el sol está al este', cerca(posicionSol({ hora: 8, dia: 80, latitud: 6.25 }).azimut, 90, 8) && posicionSol({ hora: 8, dia: 80 }).direccion[0] > 0.8);
prueba('de tarde al oeste', posicionSol({ hora: 16, dia: 80 }).direccion[0] < -0.8);
/* Medellín (6,25° N): en junio el sol de mediodía va al norte (−z), en diciembre al sur (+z) */
prueba('junio: mediodía al norte', posicionSol({ hora: 12, dia: 172 }).direccion[2] < 0);
prueba('diciembre: mediodía al sur', posicionSol({ hora: 12, dia: 355 }).direccion[2] > 0);
prueba('dirección unitaria', cerca(Math.hypot(...posicionSol({ hora: 9.3, dia: 40 }).direccion), 1, 1e-9));
prueba('masa de aire 1 en el cenit y ~38 en el horizonte', cerca(masaDeAire(90), 1, 0.01) && cerca(masaDeAire(0), 38, 1.5));
const m = perfilDeHora(12), t = perfilDeHora(17.75), n = perfilDeHora(21);
const rgb = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
prueba('mediodía: sol fuerte y casi blanco, sin noche', m.sol.intensidad > 2.3 && rgb(m.sol.color)[2] > 180 && m.noche === 0);
prueba('atardecer: sol más débil y naranja', t.sol.intensidad < m.sol.intensidad && rgb(t.sol.color)[2] < rgb(t.sol.color)[0] * 0.5);
prueba('noche: noche 1, luna débil y exposición alta', n.noche === 1 && n.sol.intensidad < 0.5 && n.exposicion > m.exposicion);
prueba('la calima apaga el sol bajo', perfilDeHora(17.5, { turbidez: 3 }).sol.intensidad < perfilDeHora(17.5, { turbidez: 1 }).sol.intensidad);
prueba('sin números raros', [m, t, n].every(p => Object.values(p.cielo).every(Number.isFinite) && Number.isFinite(p.exposicion)));
console.log((mal ? '✗ ' : '✓ ') + ok + ' de ' + (ok + mal) + ' (el sol según la hora)'); process.exit(mal ? 1 : 0);

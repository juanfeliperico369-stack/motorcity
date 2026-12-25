/* Motor City 6 · render/sol.js — el sol y el cielo según la hora (6.4.0, 25-dic-2026).
 * Cálculo puro, sin Three: dónde está el sol (astronomía de bolsillo, error < 1° para un juego) y qué luz da eso.
 * - posicionSol({ hora, dia, latitud }): la elevación y el azimut, y la dirección hacia el sol en el mundo del motor
 *   (x = este, y = arriba, z = sur), lista para iluminacion.js.
 * - perfilDeHora(hora, opciones): un perfil completo para crearIluminacion/luz.hora(), con el color del sol enrojecido
 *   por la masa de aire (Kasten y Young), la intensidad, el cielo del cenit y del horizonte, el rebote del suelo, la
 *   niebla, la exposición y «noche» (0 de día, 1 de noche cerrada), que enciende las ventanas de las fachadas.
 * Por defecto: Medellín (6,25° N), con la hora solar local. */
const RAD = Math.PI / 180, clamp01 = v => Math.max(0, Math.min(1, v));
const mezclar = (a, b, t) => a + (b - a) * t;
const hex = c => [(c >> 16) & 255, (c >> 8) & 255, c & 255].map(v => v / 255);
const aHex = ([r, g, b]) => (Math.round(clamp01(r) * 255) << 16) | (Math.round(clamp01(g) * 255) << 8) | Math.round(clamp01(b) * 255);
const mezclarColor = (a, b, t) => aHex(hex(a).map((v, i) => mezclar(v, hex(b)[i], t)));

export const MEDELLIN = Object.freeze({ latitud: 6.25 });

/** hora: 0–24 (hora solar local); dia: 1–365 del año. */
export function posicionSol({ hora = 15, dia = 172, latitud = MEDELLIN.latitud } = {}) {
  if (![hora, dia, latitud].every(Number.isFinite)) throw new TypeError('posicionSol: números finitos');
  const decl = -23.44 * RAD * Math.cos((2 * Math.PI / 365) * (dia + 10));      /* la declinación del sol */
  const H = (hora - 12) * 15 * RAD, lat = latitud * RAD;                          /* el ángulo horario */
  const sinEl = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(H);
  const elevacion = Math.asin(Math.max(-1, Math.min(1, sinEl)));
  /* azimut desde el norte, hacia el este */
  const az = Math.atan2(-Math.sin(H) * Math.cos(decl), Math.cos(lat) * Math.sin(decl) - Math.sin(lat) * Math.cos(decl) * Math.cos(H));
  const azimut = (az + 2 * Math.PI) % (2 * Math.PI), ce = Math.cos(elevacion);
  return { elevacion: elevacion / RAD, azimut: azimut / RAD, direccion: [Math.sin(azimut) * ce, Math.sin(elevacion), -Math.cos(azimut) * ce] };
}

/* la masa de aire (Kasten y Young, 1989): 1 con el sol arriba, ~38 en el horizonte */
export function masaDeAire(elevacionGrados) {
  const e = Math.max(-0.5, elevacionGrados);
  return 1 / (Math.sin(e * RAD) + 0.50572 * Math.pow(e + 6.07995, -1.6364));
}

/* paleta por elevación (grados): de noche a mediodía; entre puntos se mezcla */
const TRAMOS = [
  { e: -12, cenit: 0x0b1424, horiz: 0x1a2436, luz: 0x5a6c94, rebote: 0x2a2a30, hemi: 0.42, niebla: 0x1c2534, expo: 1.2 },
  { e: -4, cenit: 0x26355a, horiz: 0x8a6a72, luz: 0x6a6f8c, rebote: 0x2a2624, hemi: 0.4, niebla: 0x5d5560, expo: 1.3 },
  { e: 3, cenit: 0x4a6a9c, horiz: 0xf0a070, luz: 0xc8a890, rebote: 0x5a4a3a, hemi: 0.7, niebla: 0xd8a888, expo: 1.15 },
  { e: 15, cenit: 0x4d7fb6, horiz: 0xdcc9b4, luz: 0xbfccd8, rebote: 0x6a6252, hemi: 0.88, niebla: 0xc9ccc8, expo: 1.08 },
  { e: 45, cenit: 0x4f86b9, horiz: 0xc9d9e2, luz: 0xbfd0df, rebote: 0x6e6858, hemi: 0.95, niebla: 0xc3d3dc, expo: 1.06 },
];

/** Un perfil de luz para la hora. opciones: { dia, latitud, turbidez (1 limpio … 3 calima) }. */
export function perfilDeHora(hora, { dia = 172, latitud = MEDELLIN.latitud, turbidez = 1.6 } = {}) {
  const s = posicionSol({ hora, dia, latitud }), e = s.elevacion;
  let i = 0; while (i < TRAMOS.length - 2 && e > TRAMOS[i + 1].e) i++;
  const a = TRAMOS[i], b = TRAMOS[i + 1], t = clamp01((e - a.e) / (b.e - a.e));
  /* el sol: la atmósfera se come primero el azul, por eso al atardecer es naranja (extinción por canal) */
  const m = e > -1 ? Math.min(masaDeAire(e), 40) : 40;
  const tau = [0.045, 0.085, 0.19].map(k => k * turbidez);
  const trans = tau.map(k => Math.exp(-k * m));
  const brillo = Math.max(...trans);
  const color = aHex(trans.map(v => v / brillo));
  const sobre = clamp01((e + 1) / 4);                         /* el sol entra al subir del horizonte */
  const intensidad = 2.7 * brillo * sobre;
  const noche = clamp01((2 - e) / 10);
  /* de noche la «luz principal» es la luna, fría y débil, desde arriba */
  const direccion = e > -1 ? s.direccion : [0.3, 0.85, 0.42];
  return {
    hora, elevacion: e, azimut: s.azimut, noche,
    sol: { color: e > -1 ? color : 0x8a9cc8, intensidad: e > -1 ? Math.max(intensidad, 0) : 0.32, direccion },
    cielo: { cenit: mezclarColor(a.cenit, b.cenit, t), horizonte: mezclarColor(a.horiz, b.horiz, t), luz: mezclarColor(a.luz, b.luz, t), rebote: mezclarColor(a.rebote, b.rebote, t), intensidad: mezclar(a.hemi, b.hemi, t) },
    niebla: { color: mezclarColor(a.niebla, b.niebla, t) },
    exposicion: mezclar(a.expo, b.expo, t),
  };
}

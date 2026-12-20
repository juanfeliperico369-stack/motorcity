/* Turno Cero · src/textos.js — la portada y las frases del juego.
   - Para mayores de 12 (T‑1, lo propuesto mientras el autor contesta): sin armas ni drogas. El lenguaje es «de calle»
     (parce, qué boleta, ¡uy!) o «suave», a gusto, en la portada y en las opciones. No hay groserías fuertes.
   - pedirEntrada(): la portada antes de jugar. No pregunta la edad ni recoge ningún dato personal.
   - texto(clave, datos): la frase según el gusto, con {campos} reemplazados.
   - Junto a un lugar de respeto, las frases son siempre sobrias y dicen el nombre del lugar ({lugar}). */
const CLAVE_LENGUAJE = 'turnocero.lenguaje';
const leer = k => { try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; } };
const escribir = (k, v) => { try { globalThis.localStorage?.setItem(k, v); return true; } catch { return false; } };

export const lenguajeSuave = () => leer(CLAVE_LENGUAJE) === 'suave';
export const fijarLenguaje = suave => escribir(CLAVE_LENGUAJE, suave ? 'suave' : 'calle');
export const nombreLenguaje = () => (lenguajeSuave() ? 'Lenguaje: suave' : 'Lenguaje: de calle');

const FRASES = {
  choque: { calle: '¡Uy, qué totazo! Ojo con las paredes, parce.', suave: '¡Uy, qué golpe! Ojo con las paredes.' },
  frenaParaBajar: { calle: 'Frena primero, que así no se baja nadie.', suave: 'Frena primero para bajarte.' },
  sinEspacio: { calle: 'No hay por dónde bajarse aquí: busque un hueco.', suave: 'No hay espacio para bajarte aquí.' },
  subir: { calle: 'Arranque, que la loma no espera.', suave: 'Listo para arrancar.' },
  llegaste: { calle: 'Llegó a {destino}. ¡Bien manejado, parce!', suave: 'Llegaste a {destino}.' },
  respeto: { calle: '{lugar}: aquí se camina despacio.', suave: '{lugar}: aquí se camina despacio.' },
  respetoVehiculo: { calle: '{lugar}: aquí se entra a pie.', suave: '{lugar}: aquí se entra a pie.' },
  borde: { calle: 'Hasta aquí llega el mapa por ahora: El Poblado y Las Palmas.', suave: 'Hasta aquí llega el mapa por ahora.' },
  puenteCerrado: { calle: '{puente}: el paso a {orilla} está cerrado por obras. Toca dar la vuelta.', suave: '{puente}: el paso a {orilla} está cerrado. Da la vuelta.' },
  guardado: { calle: 'Guardado ✓', suave: 'Guardado ✓' },
  persecucion: { calle: '¡Tránsito lo tiene en la mira!', suave: '¡Los agentes de tránsito te siguen!' },
  persecucionAyuda: { calle: 'Piérdalos: que ningún agente lo vea', suave: 'Que ningún agente te vea por un rato' },
  multa: { calle: 'Lo pararon. La multa se paga trabajando en el taller…', suave: 'Te pararon: la multa se paga en el taller.' },
  escapaste: { calle: '¡Se les voló! +{puntos}', suave: '¡Los perdiste! +{puntos}' },
};
/** La frase según el gusto del jugador, con {campos} reemplazados. */
export function texto(clave, datos = {}) {
  const f = FRASES[clave];
  if (!f) return '';
  return (lenguajeSuave() ? f.suave : f.calle).replace(/\{(\w+)\}/g, (_, k) => String(datos[k] ?? ''));
}

/** Muestra la portada y resuelve cuando el jugador toca «Jugar». */
export function pedirEntrada(doc = globalThis.document) {
  return new Promise(resolver => {
    const portada = doc?.getElementById('portada');
    if (!portada) { resolver(); return; }
    const jugar = doc.getElementById('jugar'), suave = doc.getElementById('pLenguaje');
    const pintar = () => { suave.setAttribute('aria-pressed', String(lenguajeSuave())); suave.textContent = nombreLenguaje(); };
    pintar();
    suave.onclick = () => { fijarLenguaje(!lenguajeSuave()); pintar(); };
    jugar.onclick = () => { portada.hidden = true; resolver(); };
    portada.hidden = false; jugar.focus?.();
  });
}

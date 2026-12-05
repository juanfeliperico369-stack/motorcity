/* Turno Cero · juego/src/aviso-18.js — lo 18+ (decisión 8 del autor, el 5‑dic: se queda como está, con el lenguaje fuerte
   que se puede suavizar).
   - pedirEntrada(): el aviso antes de jugar. Solo se guarda en este celular que se aceptó: no se pregunta la fecha de
     nacimiento ni se recoge ningún dato personal.
   - El lenguaje: «fuerte» (el de siempre) o «suave», a gusto, también desde las opciones. texto(clave, datos) da la frase
     según el gusto. Las frases de la historia llegan con el guion nuevo (F6.3, Gemini con Claude B y aprobado por el
     autor); estas son las del mundo abierto.
   - Junto al Memorial del 11 de Septiembre (los objetos con `respeto`), las frases son siempre sobrias.
   Gemini puede rehacer el aspecto del aviso (index.html, #puerta18) sin tocar esta lógica. */
const CLAVE = 'turno-cero.aviso18', CLAVE_LENGUAJE = 'turno-cero.lenguaje';
const leer = k => { try { return globalThis.localStorage?.getItem(k) ?? null; } catch { return null; } };
const escribir = (k, v) => { try { globalThis.localStorage?.setItem(k, v); return true; } catch { return false; } };

export const lenguajeSuave = () => leer(CLAVE_LENGUAJE) === 'suave';
export const fijarLenguaje = suave => escribir(CLAVE_LENGUAJE, suave ? 'suave' : 'fuerte');

const FRASES = {
  choque: { fuerte: '¡Qué totazo! Ojo con las paredes, parcero.', suave: '¡Uy, qué golpe! Ojo con las paredes.' },
  frenaParaBajar: { fuerte: 'Frena primero, que así no se baja nadie.', suave: 'Frena primero para bajarte.' },
  sinEspacio: { fuerte: 'No hay por dónde bajarse aquí: busca un hueco.', suave: 'No hay espacio para bajarte aquí.' },
  subir: { fuerte: 'Arranca, que Manhattan no espera.', suave: 'Listo para arrancar.' },
  llegaste: { fuerte: 'Llegaste a {destino}. Bien manejado.', suave: 'Llegaste a {destino}.' },
  respeto: { fuerte: 'Memorial del 11 de Septiembre: aquí se camina despacio y en silencio.', suave: 'Memorial del 11 de Septiembre: aquí se camina despacio y en silencio.' },
  respetoVehiculo: { fuerte: 'Al memorial se entra a pie.', suave: 'Al memorial se entra a pie.' },
  borde: { fuerte: 'Hasta aquí llega esta parte de Manhattan por ahora.', suave: 'Hasta aquí llega esta parte de Manhattan por ahora.' },
  guardado: { fuerte: 'Guardado ✓', suave: 'Guardado ✓' },
};
/** La frase según el gusto del jugador, con {campos} reemplazados. */
export function texto(clave, datos = {}) {
  const f = FRASES[clave];
  if (!f) return '';
  return (lenguajeSuave() ? f.suave : f.fuerte).replace(/\{(\w+)\}/g, (_, k) => String(datos[k] ?? ''));
}

/** Muestra el aviso 18+ si en este celular no se ha aceptado, y resuelve cuando el jugador entra. */
export function pedirEntrada(doc = globalThis.document) {
  return new Promise(resolver => {
    const puerta = doc?.getElementById('puerta18');
    if (!puerta || leer(CLAVE) === 'si') { if (puerta) puerta.hidden = true; resolver(); return; }
    const entrar = doc.getElementById('entrar18'), salir = doc.getElementById('salir18'), suave = doc.getElementById('suave18'), nota = doc.getElementById('nota18');
    const pintar = () => { suave.setAttribute('aria-pressed', String(lenguajeSuave())); suave.textContent = lenguajeSuave() ? 'Lenguaje: suave' : 'Lenguaje: fuerte'; };
    pintar();
    suave.onclick = () => { fijarLenguaje(!lenguajeSuave()); pintar(); };
    salir.onclick = () => {
      if (globalThis.history && history.length > 1) { history.back(); return; }
      nota.textContent = 'Turno Cero se queda cerrado. Vuelve cuando quieras.';
    };
    entrar.onclick = () => { escribir(CLAVE, 'si'); puerta.hidden = true; resolver(); };
    puerta.hidden = false; entrar.focus?.();
  });
}

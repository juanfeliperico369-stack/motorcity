/* Turno Cero · juego/src/arranque.js — la entrada: primero el aviso 18+ y después Manhattan.
   Los datos llegan por ?datos= (por defecto, la tanda 1 de este repositorio: juegos/turno-cero/mundo/manhattan/). Solo
   se aceptan del mismo sitio que la página. */
import { pedirEntrada } from './aviso-18.js';
import { iniciar } from './escena.js';

const $ = id => document.getElementById(id);
const POR_DEFECTO = new URL('../mundo/manhattan/', location.href);
let datos = POR_DEFECTO;
try {
  const pedido = new URLSearchParams(location.search).get('datos');
  if (pedido) {
    const u = new URL(pedido, location.href);
    if (!u.pathname.endsWith('/')) u.pathname += '/';   /* la carpeta: «indice.json» se busca adentro */
    if (u.origin === location.origin) datos = u;
  }
} catch { /* un ?datos= mal escrito: los de siempre */ }

pedirEntrada().then(() => iniciar({ datos })).catch(e => {
  $('carga').hidden = false; $('cargaTexto').textContent = 'No se pudo cargar Manhattan: ' + e.message;
  const b = $('reintentar'); b.hidden = false; b.onclick = () => location.reload(); console.error(e);
});

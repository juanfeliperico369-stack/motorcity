#!/usr/bin/env node
/* Reparte el kit común del autor a todos sus repositorios (los que estén clonados junto a motorcity):
     · PROTOCOLO-AUTOR.md en la raíz · docs/SKILLS-ECOSISTEMA.md · .cursor/rules/ecosistema.mdc
     · las skills del ecosistema en .claude/skills/ y .agents/skills/ (cada una desde su repositorio de origen)
     · una línea que apunta al protocolo en CLAUDE.md, AGENTS.md y GEMINI.md (los crea si el repositorio no tiene ninguno)
   Uso: node herramientas/kit-ecosistema.mjs [carpeta-con-los-repositorios]   (por defecto, la carpeta de arriba de motorcity)
   Es idempotente: correrlo dos veces no cambia nada. Edita las skills en su origen, nunca en las copias. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const KIT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'kit-ecosistema');
const BASE = path.resolve(process.argv[2] || path.join(KIT, '..', '..', '..'));
const ORIGEN = {   /* repositorio de origen → skills que reparte (por prefijo o nombre exacto) */
  motorcity: [/^motor-city-/], 'Run-City': [/^run-city-/, /^plan-vivo-y-relevo$/], RunRunZero: [/^run-scooter-/],
  MetroZero: [/^el-metro-(desarrollo|arte|calidad-movil)$/, /^medellin-fiel$/, /^coordinacion-multi-ia$/],
  doczero: [/^doc-element-desarrollo$/, /^metodo-del-autor$/], RobloxPower: [/^nucleo-unico-3d-roblox$/], unonexus: [/^industry-art$/], Planet: [/^planets-at-war-/], Duo: [/^duo-blaster-/],
  mazmorra: [/^mazmorra-desarrollo$/]

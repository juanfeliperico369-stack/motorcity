# Seguridad · Motor City y la demo de Turno Cero

> Revisado el 15‑dic‑2026 por el Claude central, a pedido del autor («crea una buena seguridad y no lo dejes con fugas»).

## Lo propio de este repositorio
- **El APK de Turno Cero** (`MotorCity-getaway.apk`, flujo `apk-juegos.yml`) sale con una llave de depuración nueva en cada
  corrida: no hay llave guardada que se pueda robar, pero cada APK nuevo pide desinstalar el anterior. Cuando Turno Cero tenga
  su sección y su APK propio, se hace como en Run City: la llave en *Secrets* (o cifrada en la caché con una frase secreta) y,
  para Google Play, **Play App Signing**.
- **Falsas alarmas conocidas:** en `dist/*.html` hay datos en base64 (un ZIP y modelos) que contienen por azar textos como
  `AIza…`. No son llaves de Google: el escáner de GitHub no los marca y aquí quedan anotados para que nadie se asuste.

## Cómo avisar una falla de seguridad
- **No abras un issue público** con el detalle de una falla.
- Usa **«Report a vulnerability»** en la pestaña *Security* del repositorio (se activa en el paso 5 de abajo). Mientras no
  esté activo, abre un issue que diga solo «tengo una falla de seguridad que reportar», sin detalles, y el titular te contacta.
- Se responde en 7 días. Lo que se arregle se cuenta en la bitácora del repositorio cuando ya esté publicado.

## Lo que ya está (comprobado el 15‑dic‑2026)
- **Ninguna llave, token ni contraseña en el código.** Se buscó en todo lo que sigue el repositorio: llaves privadas, tokens de
  GitHub, de Google y de otras nubes, contraseñas de firma y archivos `.jks`, `.keystore`, `.p12`, `.pem` y `.env`.
- GitHub tiene activos el **escaneo de secretos** y la **protección al subir** (*push protection*).
- `.gitignore` bloquea llaves, contraseñas y configuraciones locales: nunca entran al repositorio.
- Ningún flujo de GitHub Actions usa `pull_request_target`. Los PR de forks no reciben secretos.
- El juego no tiene servidores ni cuentas, no recoge datos personales y guarda la partida solo en el aparato.

## Lo que solo el titular puede hacer (la sesión de Claude no tiene permiso de cambiar los ajustes)
En github.com, en este repositorio:
1. *Settings → Actions → General → Approval for running fork pull request workflows from contributors* →
   **«Require approval for all external contributors»**.
2. *Settings → Actions → General → Workflow permissions* → **«Read repository contents and packages permissions»**. Los flujos
   que publican piden su permiso de escritura en el archivo.
3. *Settings → General → Pull Requests* → **«Automatically delete head branches»**.
4. *Settings → Code security* → **Dependabot alerts**, **Dependabot security updates** y **Private vulnerability reporting**.
5. *Settings → Rules → Rulesets*: para `main`, exigir PR y pruebas en verde, y bloquear el push forzado y el borrado.
6. La verificación en dos pasos (mejor con *passkey*) en GitHub, Google Play Console y el correo de la cuenta.

## Reglas para quien trabaje aquí (personas e IA)
- **Nunca** subas una llave, una contraseña, un token ni un `.env`. Si pasa, avisa en el acto: se cambia la llave. Borrar el
  commit no basta, y está prohibido reescribir la historia.
- Lo secreto va en *Secrets* de GitHub Actions, se usa por variable de entorno y nunca se imprime.
- Ningún flujo nuevo con `pull_request_target`, ni con permisos de escritura en flujos que corren en PR.
- Las acciones de terceros, fijadas a un commit (`uses: dueño/accion@<sha de 40 caracteres>`).
- El juego no carga nada de otros sitios ni recoge datos personales.

La guía completa, con el porqué de cada paso, está en `SECURITY.md` del repositorio Run-City.

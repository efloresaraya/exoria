# Formulario de contacto con Google Sheets

El formulario del sitio envía cada mensaje a un script de Google que lo guarda en una planilla y te avisa por correo.

## 1. Crear la planilla
1. Entra a https://sheets.new con la cuenta de Google donde quieres recibir los mensajes.
2. Ponle de nombre **NoxdrIA – Contactos**.

## 2. Pegar el script
1. En la planilla: **Extensiones → Apps Script**.
2. Borra todo lo que aparece y pega el contenido de `Code.gs`.
3. (Opcional) En la línea `const CC = '';` escribe el correo de Antonio entre las comillas para que él también reciba el aviso.
4. Guarda (ícono de disquete o Cmd+S).

## 3. Autorizar y probar
1. Arriba, en el selector de funciones, elige **probar** y presiona **Ejecutar**.
2. Google pedirá permisos: **Revisar permisos** → elige tu cuenta → si aparece "Google no verificó esta app", entra a **Configuración avanzada → Ir a … (no seguro)** → **Permitir**. Es tu propio script, por eso Google no lo tiene verificado.
3. Revisa que en la planilla apareció la hoja **Contactos** con una fila de prueba, y que te llegó un correo. Borra la fila de prueba.

## 4. Publicar como aplicación web
1. **Implementar → Nueva implementación**.
2. En el engranaje de "Seleccionar tipo", elige **Aplicación web**.
3. Descripción: `Formulario NoxdrIA`.
4. **Ejecutar como:** Yo.
5. **Quién tiene acceso:** Cualquier persona.
6. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

Esa URL es la que va en el sitio, en `index.html`, en la línea `const FORM_ENDPOINT = '...'`.

## Si cambias el script después
**Implementar → Administrar implementaciones → lápiz (editar) → Versión: Nueva versión → Implementar.** Así la URL sigue siendo la misma.

## Límites
Google limita la cantidad de correos diarios que puede enviar un script (con una cuenta Gmail gratuita, del orden de 100 al día). Para un formulario de contacto alcanza de sobra; si se supera, los mensajes igual quedan guardados en la planilla.

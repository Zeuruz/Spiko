# S-Piko v1.1

Web app minimalista para aprender inglés real y *slang* de Estados Unidos usando tu voz, con **segmentación gramatical por colores**, **piezas intercambiables**, **voz masculina** y **modo sin conexión** con categorías.

## Archivos incluidos
- `icon.png`: Ícono minimalista mate de S-Piko (favicon y acceso directo en iPhone).
- `index.html`: Estructura principal (Micrófono, Categorías, Guardados y Ajustes).
- `styles.css`: Diseño mate (desaturado) en modo oscuro y claro.
- `data.js`: 6 categorías de frases listas para usar sin internet.
- `app.js`: Reconocimiento de voz, voz masculina (`1x` / `0.75x`), integración con Google Gemini API y guardado local.

## Cómo subirla a GitHub Pages
1. Descomprime este `.zip`.
2. Crea un repositorio nuevo en GitHub (por ejemplo `s-piko`).
3. Sube los archivos dentro de `S-Piko-v1.1/` a la raíz del repositorio.
4. Ve a **Settings > Pages**, elige la rama `main` y carpeta `/ (root)`, y guarda.

## Cómo activar la IA para frases ilimitadas
1. Abre la app y toca el ícono de **⚙️ Ajustes**.
2. Pega tu clave gratuita de **Google Gemini API**.
3. La clave se guarda únicamente en la memoria local de tu dispositivo (nunca se sube a GitHub).

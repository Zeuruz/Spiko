# S-Piko v1.4

Web app minimalista para aprender inglés real y *slang* de Estados Unidos usando tu voz, con **segmentación gramatical por colores**, **dictado directo a caja editable**, **actividad interactiva de refuerzo**, **voz masculina** y **modo sin conexión**.

## Novedades en v1.4
- **Dictado corregido (adiós texto congelado):** Todo lo que dictas cae directo en una caja de texto multilínea editable (`<textarea>`), con botón `✕` para limpiar rápido. Cuando terminas de hablar (o al tocar **Ir**), traduce exactamente lo que está en esa caja.
- **Actividad rápida de refuerzo ("Iniciar actividad"):** Al final del panel de cada palabra de color puedes iniciar un mini test interactivo con las 5 frases de esa misma palabra:
  - Completa / escribe cómo se dice la frase en inglés.
  - Botón para escuchar la palabra o la frase en cualquier momento.
  - Calificación instantánea, pista opcional y progreso (1/5 a 5/5).
- **Caché evitado:** `index.html` carga `styles.css?v=1.4`, `data.js?v=1.4` y `app.js?v=1.4` para que Safari en iPhone siempre muestre la versión nueva al instante.

## Cómo actualizar en GitHub
1. Descomprime `S-Piko-v1.4.zip`.
2. Arrastra los 5 archivos dentro de `S-Piko-v1.4/` a la raíz de tu repositorio en GitHub y confirma (*Commit changes*).

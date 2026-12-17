# Confia · demo

Prototipo web de **Confia**, plataforma de monitoreo ambiental y alerta temprana de calidad del agua para la **gran minería** (Bootcamp The Builders Camp 2026).

Servimos a empresas mineras, y en especial a la gran minería, con una oferta enfocada en seguridad y calidad. Nos diferenciamos por fiabilidad. Nuestras palancas: personas éticas, recursos y tecnología de vanguardia.

> **Demostración.** Todos los datos, ubicaciones, tiempos, umbrales y personas son ficticios o ilustrativos. No hay conexión con sensores, la DGA ni sistemas SCADA. Una alerta es una señal para revisar, no una confirmación de contaminación.

## Vistas
- **Confia**: propuesta de valor, palancas y cómo funciona en cada faena.
- **Panorama**: riesgo general, alertas activas, 7 indicadores (pH, Mn, Cu, As, turbidez, conductividad, temperatura), gráficos 24 h / 7 días, estado de estaciones.
- **Mapa de cuenca**: esquema de la operación, descargas, estaciones, captaciones aguas abajo, flujo y sector anómalo; al seleccionar una estación se ven sus datos.
- **Alertas**: niveles verde/amarillo/naranja/rojo, explicación, acción recomendada y receptores aguas abajo.
- **Análisis e IA**: línea de base, anomalías, tendencia, explicación de la señal, desplazamiento estimado por el río.
- **Cumplimiento**: umbrales versionados, historial de monitoreo, incidentes, informes exportables y evidencia.
- **Bitácora**: cronología, responsables, estados de incidentes y registro de decisiones.
- **Configuración**: estaciones, sensores, usuarios/permisos y umbrales.

Caso de demostración (Confia está pensada para varias faenas de gran minería): alza inusual de manganeso en la estación EM-03 (Los Bronces / cuenca del río Mapocho).

## Uso
Sitio estático (HTML, CSS y JavaScript sin dependencias). Abre `index.html` o publícalo con GitHub Pages (Settings → Pages → rama `main`, carpeta raíz). Los cambios que hagas en la demo (decisiones, umbrales) se guardan solo en tu navegador; "Restablecer demo" en Configuración los borra.

## App instalable (PWA)
Confia es web y app a la vez, sin costo: al publicarla en GitHub Pages se puede instalar desde el navegador.
- **Computador (Chrome/Edge):** ícono de instalar en la barra de direcciones o menú ⋮ → *Instalar Confia*.
- **Android (Chrome):** menú ⋮ → *Instalar app*.
- **iPhone/iPad (Safari):** Compartir → *Agregar a pantalla de inicio*.

Archivos que lo hacen posible: `manifest.webmanifest`, `sw.js` (funcionamiento sin conexión) e `icons/`.

# ConfIA · demo

Prototipo web de **ConfIA**, plataforma de monitoreo ambiental y alerta temprana de calidad del agua para la **gran minería** (Bootcamp The Builders Camp 2026).

Servimos a empresas mineras, y en especial a la gran minería, con una oferta enfocada en seguridad y calidad. Nos diferenciamos por fiabilidad. Nuestras palancas: personas éticas, recursos y tecnología de vanguardia.

> **Demostración.** Salvo los hechos públicos citados con su fuente, todos los datos, ubicaciones, tiempos, umbrales y personas son ficticios o ilustrativos. No hay conexión con sensores, la DGA ni sistemas SCADA. Una alerta es una señal para revisar, no una confirmación de contaminación.

## Cómo se entra
1. **Inicio** → *Entrar a la demo*.
2. **¿De qué empresa minera eres?** Cuatro mineras reales, cada una con contexto público citado (noticias y comunicados, corte al 17 dic 2026, 10:00) y necesidades distintas:
   - *Anglo American · Los Bronces* (río Mapocho): contingencia desde el 25 nov 2026. Módulo *Contingencia Los Bronces*.
   - *Codelco · División Andina* (ríos Blanco y Aconcagua): derrame parcial de relaves del 5 nov 2026 y cierre preventivo de captaciones. Módulo *Captaciones del Aconcagua*.
   - *Codelco · Distrito Norte* (Chuquicamata, tranque Talabre, río Loa): barrera hidráulica, arsénico natural y agua desalada. Módulo *Pozos y agua subterránea*.
   - *Minera Los Pelambres* (tranque El Mauro, estero Pupío): rebalse de piscinas de drenaje en el temporal de julio de 2026. Módulo *Tranque El Mauro y lluvias*.

   En todas, las lecturas de sensores, las alertas ("Ejercicio: …") y los usuarios son **simulados**. ConfIA no está conectada a sistemas de estas empresas ni está afiliada a ellas. No se usan sus logos.
3. **Iniciar sesión**: cualquier usuario y contraseña (no se guardan) y un rol: Operador, Jefe de turno o Responsable ambiental.

## Navegación (barra lateral en 4 grupos)
- **Operación**: Resumen operativo, Mapa de cuenca, Puntos de monitoreo (con detalle por punto), Estado de instrumentos y un módulo propio de cada empresa (Contingencia Los Bronces / Captaciones del Aconcagua / Pozos y agua subterránea / Tranque El Mauro y lluvias), con el contexto público arriba y el ejercicio simulado abajo.
- **Respuesta**: Centro de alertas (Activas, Asignadas a mí, En seguimiento, Descartadas, Historial; filtros) con acciones Reconocer, Asignar, Solicitar muestra, Registrar decisión o acción, Descartar con motivo y Resolver con condición verificable. Bitácora inmutable con correcciones vinculadas.
- **Cumplimiento**: Reportes (borrador → pendiente de aprobación → aprobado → exportado) y Aprobaciones (solo Responsable ambiental).
- **Administración**: Umbrales versionados y Usuarios y roles (matriz de permisos; se puede probar otro rol).

Severidad ambiental, estado del instrumento y estado de gestión se muestran por separado.

## Archivos
`js/data.js` (datos demo por empresa), `js/charts.js` (gráficos SVG), `js/core.js` (estado, permisos, cálculos y acciones), `js/views.js` (pantallas), `js/app.js` (navegación y app instalable), `css/styles.css` + `css/app.css`.

## Uso
Sitio estático (HTML, CSS y JavaScript sin dependencias). Publícalo con GitHub Pages (Settings → Pages → rama `main`, carpeta raíz). Lo que registras en la demo se guarda solo en tu navegador; "Reiniciar datos de esta empresa" en Usuarios y roles lo borra.

## App instalable (PWA)
ConfIA es web y app a la vez, sin costo: al publicarla en GitHub Pages se puede instalar desde el navegador.
- **Computador (Chrome/Edge):** ícono de instalar en la barra de direcciones o menú ⋮ → *Instalar ConfIA*.
- **Android (Chrome):** menú ⋮ → *Instalar app*.
- **iPhone/iPad (Safari):** Compartir → *Agregar a pantalla de inicio*.

Archivos que lo hacen posible: `manifest.webmanifest`, `sw.js` (funcionamiento sin conexión) e `icons/`.

## Créditos de fotografías
Imágenes de Wikimedia Commons, recortadas y reducidas:
- "20150125111830 Río Coya canyon" — WeHaKa, CC BY-SA 4.0
- "Rajo abierto Óxidos Encuentro 2017a" — WeHaKa, CC BY-SA 4.0
- "Agua quieta Río Mapocho" — Ignacio Espinoza D., CC BY-SA 4.0
- "Invierno 2011, Pelambres, Chile" — Nelson Pérez, CC BY-SA 3.0

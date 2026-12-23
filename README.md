# BillCTRL

*by OmT Finance*

Versión **1.0.4**. Las correcciones y ajustes suben el último número; las novedades, el del medio.

Web app (PWA) para las facturas de casa, con dos entornos: **Energía** (luz) y **Telefonía** (internet, móviles y televisión). Las lee solas desde el PDF, ordena sus datos, analiza lo que pagas y compara ofertas. Misma estructura y estética que PayCTRL.

Hasta la 0.11 se llamaba WattCTRL. El repositorio, la dirección web y las claves internas (`watt:…`, sales `watt-…`, `prefix` de `inbox.json`) no cambian: de ellas dependen los datos guardados, la nube y InboxCTRL.

- **Estilo Apple** por defecto (fondo liso, listas agrupadas, iconos en cuadrados de color, SF Pro Rounded, colores del sistema), con el estilo OmT de fondos de color como opción en Opciones de visualización, igual que UnderCTRL 2.0 y PayCTRL 2.0.
- **Barra de arriba** con el icono, el nombre de la app y la vivienda al lado (como MarketCTRL y Up to 40 %); el nombre de cada pantalla va como título grande al principio de la página (el Resumen no lleva título).
- **Resumen en modo tarjeta** (como Up to 40 %): gasto del año, anillo con el reparto (energía, potencia, impuestos, otros) y el €/kWh medio, y cuatro datos (kWh, kWh/día, €/día, solo energía). Al tocarla se abre el resumen completo en un emergente que cabe entero en la pantalla (se compacta solo con letra grande o pantallas bajas).
- **iPad**: pestañas flotando abajo como menú de botones en una cápsula desplazable, viviendas en cápsula encima (como PayCTRL y UnderCTRL), y tablas (facturas, consumo por meses, precio por años y por factura) con letra algo mayor.
- **Menú ⋯ por bloques** (como UnderCTRL): Documentos suelto; Ajustes (viviendas, visualización, seguridad), Nube y copias (sincronización, importar/exportar) y Ayuda (instrucciones, información) se despliegan uno a uno; Bloquear suelto al final.
- **Facturas automáticas** (⋯ › Nube y copias): el programa del Mac InboxCTRL (común a las apps CTRL, en su propia carpeta; aquí solo la ficha `inbox.json`) vigila las carpetas de facturas (una conexión por carpeta) y deja las facturas nuevas, cifradas con la clave de la cuenta, en una bandeja de la nube (`inbox-*` en `api/sync.js`). La app las recoge tras cada sincronización (`checkInbox`): las lee, las guarda, sube el resultado y solo entonces vacía la bandeja; un turno en el servidor evita que dos dispositivos guarden la misma. Va de 5 en 5 (`INBOX_BATCH`) y, si se corta, sigue donde estaba; cada PDF se cierra al leerlo (`readPdfPages`) para no agotar la memoria del móvil. Las que no cuadran se abren para revisarlas. Aviso push vacío a los móviles (`api/_push.js`; el texto lo pone `sw.js`). La primera pasada manda todo lo que haya sin avisar.
- **Revisar una carpeta** (Subir facturas): elige una carpeta entera (en el iPhone, desde Archivos) y entran solo las que falten.
- **Entornos** (`env`, `watt:env`): en el Resumen se cambia deslizando a los lados (`swipeEnv`, como las cuadrillas de BingAPP) o tocando su nombre. Cada uno tiene su color (`data-env`), sus pantallas y sus pestañas. «Toda la casa» (lo que cuestan los dos al mes) está en el emergente de Telefonía.
- **Telefonía** (`phone.js`): lector de Movistar (`parsePhoneLines`: conceptos con IVA, extras por línea, servicios, dispositivos y fechas), probado con 11 facturas de 2026, todas al céntimo; de otras compañías, el total y las fechas, siempre con revisión. Pantallas Facturas, Evolución (cuota y extras por mes, cambios con su motivo), Extras, Mi contrato y Comparar. Cuota = total − extras; cada factura cuenta en su mes de emisión.
- La app distingue sola una factura de luz de una de teléfono (`readAnyPdf`), también las que llegan de InboxCTRL. Los datos de telefonía van en `phones` y `phoneOffers` de cada vivienda; si un dispositivo con la versión anterior los omite al sincronizar, se conservan (`applyRemote`).
- **Tamaño de la letra** (Opciones de visualización): Normal, Grande (×1,12) o Muy grande (×1,25); todos los tamaños del CSS van como `calc(Npx * var(--fs))`, como en Mi comunidad.
- **Entrada** con el icono animado (rayo blanco sobre degradado ámbar: aparece, se dibuja el rayo y lo recorre un brillo), el doble de rápida y Face ID / código / sin protección, como el resto de apps de OmT.
- **Resumen** del año: gasto en luz, consumo, precio medio por kWh (todo incluido, con su variación frente al año anterior), gasto al día, consumo al día y a qué se va el dinero (energía, potencia, impuestos, otros). Bloques Facturas, Consumo, Precio y Comparar.
- **Subir facturas**: uno o varios PDF, leídos en el dispositivo con pdf.js (`readBillPdf` → `parseBillLines`). El texto se ordena en líneas por posición y cada dato se busca por su etiqueta: periodo y días, nº y fecha de factura, comercializadora (Curenergía tiene prioridad sobre Iberdrola; se marca PVPC), CUPS de electricidad (los ES02… son de gas), peaje (2.0TD, 2.0A…), potencia contratada P1/P2, consumo por periodos (punta/llano/valle), importes de potencia, energía, descuentos, bono social, impuesto eléctrico, alquiler del contador, otros, IVA y total. Si los conceptos suman el total impreso (±0,05 €) se guarda sola; si no, se revisa en la ventana. Facturas conjuntas luz + gas: solo la parte de luz con su IVA. Las de solo gas no se reconocen como luz. **Curenergía (PVPC)** probada con 88 facturas de 2019 a 2026 (2.0A y 2.0TD), todas al céntimo: el € de Windows-1252 (0x80) de algunas de 2021 se convierte; si el consumo solo está en la tabla de lecturas por tramos, se suman sus filas; peaje y coste de la energía con los mismos kWh cuentan una vez; la financiación del bono social cuenta una vez (sale en el resumen y en el desglose, a veces en dos tramos), el «Subtotal otros conceptos» no se suma al alquiler; une las letras con tilde que pdf.js separa (los trozos se juntan sin espacio si no hay hueco), lee «Consumo en P1/P2/P3» (no la lectura del contador), el IVA reducido al 10 % (RDL 7/2026) y, en las facturas con dos tramos de precios, saca los kWh por periodo de las líneas de detalle (divididas por las veces que se repiten). Naturgy: 3 facturas conjuntas luz + gas de 2019–20, al céntimo. Fotos: a mano con la imagen adjunta. Sin duplicados (mismo periodo o número); si una factura repetida se guardó con errores, la nueva lectura la sustituye. Si el CUPS ya está en otra vivienda, va a ella.
- **Facturas**: lista por años plegables (periodo, kWh, €/kWh, total) y detalle de cada una (importes, consumo por periodos, contrato y PDF).
- **Consumo**: gráfico de barras con todos los meses desde la primera factura, que se desliza a los lados como el de precio (eje fijo, arranca en el año elegido); cada mes lleva una raya con el mismo mes del año anterior, los meses a medias van más claros y al tocar uno dice sus kWh, kWh/día, gasto y la variación. Resumen del año frente al anterior (mes de más y de menos, solo meses completos), media diaria, reparto punta/llano/valle y tabla mensual. Las facturas que abarcan dos meses se reparten por días (`monthMap`).
- **Precio**: precio medio todo incluido y solo energía, potencia al día, peso de los impuestos y de la parte fija, gráfico con todas las facturas subidas, que se desliza a los lados (26 px por factura, mes de cada una y el año debajo, eje de precios fijo, arranca en el año elegido) y dice el precio de la factura que tocas ( las de casi nada de consumo, con un €/kWh disparatado, se marcan arriba con ▲ y se dicen debajo) y tablas por año y por factura (esta, en años plegables con el total, los kWh y el €/kWh de cada año).
- **Comparar**: ofertas con precios de energía por periodo (€/kWh), potencia P1/P2 (€/kW·día) y cuota fija; calcula lo que habrías pagado en los últimos 12 meses con tus kWh, días y potencias, usando el IVA y el impuesto eléctrico de cada factura (cambiaron entre 2021 y 2024) y su alquiler (`offerCost`).
- **Viviendas** (perfiles) con «Total», **Documentos**, **Instrucciones**, **Información**, opciones de visualización (estilo Apple u OmT; en OmT, 4 fondos, «Voltio» por defecto), importar/exportar copia, nube cifrada de extremo a extremo (`api/sync.js`, claves Redis `watt:`, sales `watt-…`), deshacer.
- Vercel Web Analytics con páginas virtuales (`track`), sin datos en las rutas.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura de la app |
| `boot.js` | Tema y analítica antes de pintar (la CSP no permite scripts en línea) |
| `vercel.json` | Cabeceras de seguridad (CSP, nosniff, sin referrer…) |
| `phone.js` | Entorno Telefonía: lector, cálculos y pantallas (se carga antes que `app.js`) |
| `app.js` | Lector de facturas, cálculos, pantallas, nube y seguridad |
| `styles.css` | Estilos de PayCTRL con la paleta amarilla (al final, piezas propias) |
| `api/sync.js` | Nube cifrada (Upstash Redis en Vercel) |
| `api/_guard.js` | Contraseña y límite de intentos (por cuenta y conexión); lo usa `api/sync.js` |
| `api/_push.js` | Avisos push (VAPID); lo usa `api/sync.js` |
| `inbox.json` | Ficha para InboxCTRL: nombre, prefijo de la cuenta, tipos de archivo y carpeta propuesta |
| `vendor/` | pdf.js 3.11.174 (Apache 2.0) |
| `manifest.json`, `icons/` | Instalación en la pantalla de inicio |

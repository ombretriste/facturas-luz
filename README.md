# WattCTRL

*by OmT Finance*

Versión **0.1.0**. Las correcciones y ajustes suben el último número; las novedades, el del medio.

Web app (PWA) para guardar tus facturas de la luz: las lee solas desde el PDF, ordena sus datos y analiza el consumo, el precio y si te compensa otra oferta. Misma estructura y estética que PayCTRL, en amarillo eléctrico (ámbar → amarillo → limón).

- **Entrada** con el logo animado (anillos + rayo) y Face ID / código / sin protección, como el resto de apps de OmT.
- **Resumen** del año: gasto en luz, consumo, precio medio por kWh (todo incluido, con su variación frente al año anterior), gasto al día, consumo al día y a qué se va el dinero (energía, potencia, impuestos, otros). Bloques Facturas, Consumo, Precio y Comparar.
- **Subir facturas**: uno o varios PDF, leídos en el dispositivo con pdf.js (`readBillPdf` → `parseBillLines`). El texto se ordena en líneas por posición y cada dato se busca por su etiqueta: periodo y días, nº y fecha de factura, comercializadora (Curenergía tiene prioridad sobre Iberdrola; se marca PVPC), CUPS de electricidad (los ES02… son de gas), peaje (2.0TD, 2.0A…), potencia contratada P1/P2, consumo por periodos (punta/llano/valle), importes de potencia, energía, descuentos, bono social, impuesto eléctrico, alquiler del contador, otros, IVA y total. Si los conceptos suman el total impreso (±0,05 €) se guarda sola; si no, se revisa en la ventana. Facturas conjuntas luz + gas: solo la parte de luz con su IVA. Las de solo gas no se reconocen como luz. Fotos: a mano con la imagen adjunta. Sin duplicados (mismo periodo o número). Si el CUPS ya está en otra vivienda, va a ella.
- **Facturas**: lista por años plegables (periodo, kWh, €/kWh, total) y detalle de cada una (importes, consumo por periodos, contrato y PDF).
- **Consumo**: kWh por meses frente al año anterior, media diaria, reparto punta/llano/valle y tabla mensual. Las facturas que abarcan dos meses se reparten por días (`monthMap`).
- **Precio**: precio medio todo incluido y solo energía, potencia al día, peso de los impuestos y de la parte fija, gráfico por factura y tablas por año y por factura.
- **Comparar**: ofertas con precios de energía por periodo (€/kWh), potencia P1/P2 (€/kW·día) y cuota fija; calcula lo que habrías pagado en los últimos 12 meses con tus kWh, días y potencias, usando el IVA y el impuesto eléctrico de cada factura (cambiaron entre 2021 y 2024) y su alquiler (`offerCost`).
- **Viviendas** (perfiles) con «Total», **Documentos**, **Instrucciones**, **Información**, opciones de visualización (4 fondos, «Voltio» por defecto), importar/exportar copia, nube cifrada de extremo a extremo (`api/sync.js`, claves Redis `watt:`, sales `watt-…`), deshacer y ojo para ocultar importes.
- Vercel Web Analytics con páginas virtuales (`track`), sin datos en las rutas.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Estructura de la app |
| `boot.js` | Tema y analítica antes de pintar (la CSP no permite scripts en línea) |
| `vercel.json` | Cabeceras de seguridad (CSP, nosniff, sin referrer…) |
| `app.js` | Lector de facturas, cálculos, pantallas, nube y seguridad |
| `styles.css` | Estilos de PayCTRL con la paleta amarilla (al final, piezas propias) |
| `api/sync.js` | Nube cifrada (Upstash Redis en Vercel) |
| `vendor/` | pdf.js 3.11.174 (Apache 2.0) |
| `manifest.json`, `icons/` | Instalación en la pantalla de inicio |

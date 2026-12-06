# fondo-galaxia

Fondo animado de galaxia para cualquier web: estrellas 3D en parallax (Three.js), nebulosas (CSS) y estrellas fugaces (Canvas 2D). Sigue el ratón y el scroll, se adapta al móvil y respeta `prefers-reduced-motion`.

## Uso en HTML (sin instalar nada)

En el `<head>`:

```html
<script type="importmap">
  { "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js" } }
</script>
<script type="module" src="https://cdn.jsdelivr.net/gh/EliseoRom/fondo-galaxia@v1.0.0/galaxia.js"></script>
```

En el `<body>`:

```html
<div data-galaxia data-calidad="alta"></div>
```

Atributos opcionales: `data-calidad="alta|media|baja"`, `data-fijo="false"` (solo dentro de su contenedor), `data-fugaces="false"`, `data-velocidad="1.5"`.

## Uso con JavaScript

```js
import { crearGalaxia } from "https://cdn.jsdelivr.net/gh/EliseoRom/fondo-galaxia@v1.0.0/galaxia.js";
const destruir = crearGalaxia(document.body, { calidad: "alta" });
// destruir();  ← lo quita y libera WebGL
```

## Uso en React / Next.js

```bash
npm i three
```

Copia `galaxia.js` y `Galaxia.jsx` a tus componentes:

```jsx
import Galaxia from "@/components/Galaxia";

<Galaxia />                              // fondo fijo de toda la página
<Galaxia fijo={false} calidad="alta" />  // dentro de un hero (padre con position: relative)
```

## Opciones

| Opción | Por defecto | Qué hace |
|---|---|---|
| `calidad` | `"alta"` | `"alta"` 4.320 estrellas, hasta 3× retina, antialias · `"media"` 2.700, 2× · `"baja"` 1.350, 1× |
| `colores` | `["#ffffff","#cfe0ff","#8fb6ff","#b89cff"]` | Colores de las estrellas |
| `fondo` | `"#060810"` | Color base (`null` = transparente) |
| `nebulosa` | `true` | Brillos de color de fondo |
| `fugaces` | `true` | Estrellas fugaces |
| `colorFugaz` | `"207,224,255"` | Color r,g,b de las fugaces |
| `velocidad` | `1` | Multiplica el avance |
| `parallaxRaton` | `2` | Intensidad del seguimiento del ratón (`0` = apagado) |
| `parallaxScroll` | `true` | Las capas se mueven con el scroll |
| `fijo` | `true` | `position: fixed` detrás de toda la página |

En móvil baja automáticamente al 60 % de estrellas.

Demo: abre `index.html` con cualquier servidor local.

## Licencia

MIT

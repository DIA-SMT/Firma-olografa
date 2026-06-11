# SignaturePad ✍️

Componente de **firma manuscrita** para React. Permite firmar con el **mouse** (en computadora) o con el **dedo** (en celular/tablet) y devuelve la firma como una **imagen PNG** lista para guardar o enviar a un servidor.

No usa ninguna librería de firmas — está construido con el `<canvas>` nativo de HTML5. Es liviano, portable y sin dependencias externas.

![Ejemplo del recuadro de firma](./preview.png)

---

## ¿Qué es y cómo funciona?

El componente muestra un recuadro donde el usuario dibuja su firma. Por debajo:

1. **Captura el trazo.** Escucha los eventos de mouse (`mousedown / mousemove / mouseup`) y de tacto (`touchstart / touchmove / touchend`), así funciona igual con mouse o con el dedo.
2. **Dibuja en el canvas.** Cada vez que el puntero se mueve, traza una pequeña línea desde el punto anterior hasta el actual. Repetido muchas veces por segundo, forma una línea continua y suave.
3. **Pantallas nítidas.** Ajusta la resolución del canvas según el `devicePixelRatio` del dispositivo, para que la firma no se vea borrosa en pantallas de alta densidad (móviles, retina).
4. **Exporta la firma.** Al terminar de firmar, convierte el dibujo en una imagen PNG codificada en base64 (un texto que empieza con `data:image/png;base64,...`) mediante `canvas.toDataURL()`. Ese texto es lo que recibís en `onChange` y lo que guardás en tu base de datos.
5. **Botón de limpiar.** Borra el canvas y reinicia el estado.

> El resultado (`data:image/png;base64,...`) se puede guardar directo en una columna de texto de tu base de datos, o mostrar de nuevo con un simple `<img src={firma} />`.

---

## Requisitos

| Necesitás | Versión | ¿Obligatorio? |
|-----------|---------|---------------|
| **React** | 16.8+ (hooks) | ✅ Sí |
| **TypeScript** | cualquiera | ⚪ Opcional (el archivo es `.tsx`, pero se puede pasar a `.jsx`) |
| **Next.js** | cualquiera | ⚪ Opcional |

**No requiere instalar nada más.** No usa Tailwind, ni lucide-react, ni ninguna librería de UI. Los estilos van inline dentro del componente.

> **Nota sobre Next.js:** el componente lleva la directiva `"use client"` arriba porque usa hooks y el DOM (canvas). En el App Router esto es necesario. Si usás React puro (Vite, CRA, etc.), esa línea simplemente se ignora y no molesta.

---

## Instalación

1. Copiá el archivo [`SignaturePad.tsx`](./SignaturePad.tsx) a tu proyecto (por ejemplo, en `components/`).
2. Importalo y usalo:

```tsx
import { SignaturePad } from "@/components/SignaturePad";
```

¡Listo! No hay paso de `npm install`.

---

## Uso básico

```tsx
"use client";
import { useState } from "react";
import { SignaturePad } from "./SignaturePad";

export default function MiFormulario() {
  const [firma, setFirma] = useState<string | null>(null);

  return (
    <div>
      <SignaturePad onChange={setFirma} />
      {/* `firma` ahora contiene "data:image/png;base64,..." o null */}
    </div>
  );
}
```

Ver un ejemplo completo (con vista previa y envío) en [`example-usage.tsx`](./example-usage.tsx).

---

## Props

Todas son **opcionales**.

| Prop | Tipo | Por defecto | Descripción |
|------|------|-------------|-------------|
| `onChange` | `(dataUrl: string \| null) => void` | — | Se dispara cuando la firma cambia. Devuelve el PNG en base64, o `null` si se limpió. |
| `value` | `string \| null` | — | Firma previa (data URL) para precargar el recuadro. |
| `strokeColor` | `string` | `"#1a2744"` | Color del trazo. |
| `strokeWidth` | `number` | `2` | Grosor del trazo en píxeles. |
| `placeholder` | `string` | `"Firme aquí con el mouse o con el dedo"` | Texto dentro del recuadro vacío. |
| `label` | `string` | `"Firma del solicitante"` | Etiqueta debajo del recuadro. |
| `clearLabel` | `string` | `"Limpiar firma"` | Texto del botón de borrar. |

---

## Cómo guardar y mostrar la firma

**Guardar** (enviar al backend):

```tsx
await fetch("/api/firmas", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ firma }), // firma = "data:image/png;base64,..."
});
```

En la base de datos, guardalo en una columna de texto (`TEXT` / `varchar largo`). Es una imagen pequeña, no ocupa mucho.

**Mostrar** (después, en un panel de revisión):

```tsx
<img src={firmaGuardada} alt="Firma del solicitante" />
```

---

## Personalización del estilo

El componente trae estilos **inline** para funcionar sin configuración. Si tu proyecto usa **Tailwind** u otra solución de CSS y querés integrarlo a tu diseño, abrí `SignaturePad.tsx` y reemplazá los `style={styles.x}` por tus propias `className`. La lógica de captura no cambia.

---

## Licencia

Libre de usar y modificar. Atribución no requerida.

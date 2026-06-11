"use client";

import { useRef, useEffect, useState, useCallback } from "react";

export interface SignaturePadProps {
  /** Se dispara cada vez que la firma cambia. Devuelve un PNG en base64 (data URL) o null si está vacía. */
  onChange?: (dataUrl: string | null) => void;
  /** Valor controlado opcional (data URL de una firma previa). */
  value?: string | null;
  /** Color del trazo. Por defecto azul oscuro. */
  strokeColor?: string;
  /** Grosor del trazo en píxeles. Por defecto 2. */
  strokeWidth?: number;
  /** Texto que se muestra dentro del recuadro cuando está vacío. */
  placeholder?: string;
  /** Etiqueta debajo del recuadro (lado izquierdo). */
  label?: string;
  /** Texto del botón de limpiar. */
  clearLabel?: string;
}

/**
 * SignaturePad — captura de firma manuscrita con mouse o con el dedo.
 *
 * Sin dependencias externas: usa <canvas> nativo de HTML5.
 * La firma se entrega como imagen PNG codificada en base64 (data URL),
 * lista para guardar en una base de datos o enviar a un API.
 */
export function SignaturePad({
  onChange,
  value,
  strokeColor = "#1a2744",
  strokeWidth = 2,
  placeholder = "Firme aquí con el mouse o con el dedo",
  label = "Firma del solicitante",
  clearLabel = "Limpiar firma",
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  // Devuelve la posición del puntero (mouse o dedo) relativa al canvas.
  const getPos = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    }
    return {
      x: (e as React.MouseEvent<HTMLCanvasElement>).clientX - rect.left,
      y: (e as React.MouseEvent<HTMLCanvasElement>).clientY - rect.top,
    };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault();
    setIsDrawing(true);
    lastPos.current = getPos(e);
  };

  // Dibuja un segmento de línea desde el último punto hasta el actual.
  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault();
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !lastPos.current) return;

    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    lastPos.current = pos;
    setIsEmpty(false);
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    lastPos.current = null;
    const canvas = canvasRef.current;
    if (canvas && !isEmpty) {
      onChange?.(canvas.toDataURL("image/png"));
    }
  };

  const clear = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setIsEmpty(true);
    onChange?.(null);
  }, [onChange]);

  // Ajusta la resolución del canvas a la pantalla (evita firma borrosa en
  // pantallas retina / móviles de alta densidad).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.scale(dpr, dpr);
  }, []);

  // Si llega un `value` (firma previa) y el canvas está vacío, la dibuja.
  useEffect(() => {
    if (!value) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const img = new Image();
    img.onload = () => {
      const dpr = window.devicePixelRatio || 1;
      ctx.drawImage(img, 0, 0, canvas.width / dpr, canvas.height / dpr);
      setIsEmpty(false);
    };
    img.src = value;
    // Solo en el primer montaje con un value inicial.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={styles.wrapper}>
      <div style={styles.canvasContainer}>
        <canvas
          ref={canvasRef}
          style={styles.canvas}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          aria-label="Área de firma"
          role="img"
        />
        {isEmpty && (
          <div style={styles.placeholder}>
            <p style={styles.placeholderText}>{placeholder}</p>
          </div>
        )}
      </div>
      <div style={styles.footer}>
        <p style={styles.label}>{label}</p>
        <button type="button" onClick={clear} style={styles.button}>
          <EraserIcon />
          {clearLabel}
        </button>
      </div>
    </div>
  );
}

/** Ícono de goma de borrar en SVG inline (sin librerías). */
function EraserIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
      <path d="M22 21H7" />
      <path d="m5 11 9 9" />
    </svg>
  );
}

// Estilos inline para que el componente sea 100% portable (no requiere
// Tailwind, CSS modules, ni hojas de estilo externas). Si tu proyecto usa
// Tailwind u otra solución, podés reemplazar `style` por `className`.
const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    width: "100%",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  canvasContainer: {
    position: "relative",
  },
  canvas: {
    width: "100%",
    height: "144px",
    border: "2px dashed #d1d5db",
    borderRadius: "8px",
    backgroundColor: "#ffffff",
    cursor: "crosshair",
    touchAction: "none",
    boxSizing: "border-box",
  },
  placeholder: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  },
  placeholderText: {
    fontSize: "14px",
    color: "#9ca3af",
    userSelect: "none",
    margin: 0,
  },
  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontSize: "12px",
    color: "#9ca3af",
    fontStyle: "italic",
    margin: 0,
  },
  button: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12px",
    padding: "6px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    backgroundColor: "#ffffff",
    color: "#374151",
    cursor: "pointer",
  },
};

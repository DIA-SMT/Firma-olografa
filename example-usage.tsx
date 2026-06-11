"use client";

import { useState } from "react";
import { SignaturePad } from "./SignaturePad";

/**
 * Ejemplo mínimo de uso del SignaturePad.
 *
 * - Guarda la firma (PNG en base64) en el estado `firma`.
 * - Muestra una vista previa de lo capturado.
 * - Deshabilita el envío hasta que haya una firma.
 */
export default function EjemploFirma() {
  const [firma, setFirma] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firma) return;

    // `firma` es un string tipo "data:image/png;base64,iVBORw0KGgo..."
    // Lo podés enviar tal cual a tu API / guardar en la base de datos.
    console.log("Firma capturada:", firma.slice(0, 50) + "...");

    // Ejemplo de envío:
    // await fetch("/api/guardar", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ firma }),
    // });
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 600, margin: "0 auto", padding: 24 }}>
      <h2>Firma</h2>

      <SignaturePad onChange={setFirma} value={firma} />

      {firma && (
        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 12, color: "#6b7280" }}>Vista previa:</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={firma}
            alt="Vista previa de la firma"
            style={{ border: "1px solid #e5e7eb", borderRadius: 8, maxWidth: "100%" }}
          />
        </div>
      )}

      <button
        type="submit"
        disabled={!firma}
        style={{
          marginTop: 16,
          padding: "8px 16px",
          borderRadius: 6,
          border: "none",
          backgroundColor: firma ? "#1a2744" : "#9ca3af",
          color: "white",
          cursor: firma ? "pointer" : "not-allowed",
        }}
      >
        Enviar
      </button>
    </form>
  );
}

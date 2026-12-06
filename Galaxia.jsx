"use client"; // Next.js (App Router). En Vite/CRA se puede quitar.
// Requisitos: npm i three   ·   copia galaxia.js junto a este archivo
import { useEffect, useRef } from "react";
import { crearGalaxia } from "./galaxia.js";

/**
 * <Galaxia />                       → fondo fijo detrás de toda la página
 * <Galaxia fijo={false} />          → solo dentro de su contenedor (p. ej. un hero)
 * <Galaxia calidad="media" velocidad={1.5} colores={["#fff", "#ffd29b"]} />
 */
export default function Galaxia({ className, style, ...opciones }) {
  const ref = useRef(null);
  const clave = JSON.stringify(opciones);

  useEffect(() => {
    const destruir = crearGalaxia(ref.current, opciones);
    return destruir; // limpia WebGL y listeners al desmontar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  return (
    <div
      ref={ref}
      className={className}
      style={opciones.fijo === false ? { position: "absolute", inset: 0, ...style } : style}
      aria-hidden="true"
    />
  );
}

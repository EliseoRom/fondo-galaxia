/*!
 * galaxia.js — fondo de galaxia animado (Three.js + Canvas 2D)
 * Capas: nebulosas (CSS) · estrellas 3D en parallax (WebGL) · estrellas fugaces (Canvas 2D)
 *
 * Uso rápido (HTML):   <div data-galaxia></div>   + este módulo
 * Uso con JS:          const destruir = crearGalaxia(document.body, { calidad: "alta" });
 * Requiere "three" (npm i three, o un importmap al CDN).
 */
import * as THREE from "three";

const CALIDADES = {
  //          estrellas por capa     ratio píxel máx  antialias  textura
  baja:  { mult: 0.5, dpr: 1,   aa: false, tex: 32  },
  media: { mult: 1,   dpr: 2,   aa: false, tex: 64  },
  alta:  { mult: 1.6, dpr: 3,   aa: true,  tex: 128 },
};

const POR_DEFECTO = {
  calidad: "alta",                 // "baja" | "media" | "alta"
  colores: ["#ffffff", "#cfe0ff", "#8fb6ff", "#b89cff"],
  fondo: "#060810",                // color base (null = transparente)
  nebulosa: true,
  fugaces: true,
  colorFugaz: "207,224,255",       // r,g,b
  velocidad: 1,                    // multiplica el avance de las estrellas
  parallaxRaton: 2,                // 0 = desactivado
  parallaxScroll: true,
  fijo: true,                      // true = position:fixed detrás de toda la página
};

export function crearGalaxia(contenedor = document.body, opciones = {}) {
  const o = { ...POR_DEFECTO, ...opciones };
  const q = CALIDADES[o.calidad] || CALIDADES.alta;
  const movil = matchMedia("(max-width: 767px)").matches;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mult = movil ? Math.min(q.mult, 0.6) : q.mult;
  const dprMax = movil ? Math.min(q.dpr, 1.5) : q.dpr;

  /* ---------- Capa raíz ---------- */
  const raiz = document.createElement("div");
  raiz.setAttribute("aria-hidden", "true");
  Object.assign(raiz.style, {
    position: o.fijo ? "fixed" : "absolute", inset: "0", zIndex: o.fijo ? "-1" : "0",
    pointerEvents: "none", overflow: "hidden", background: o.fondo || "transparent",
  });
  if (o.fijo && o.fondo) {
    // Si <body> tiene fondo propio, tapa una capa con z-index:-1. Lo pasamos a <html>.
    document.documentElement.style.background = o.fondo;
    document.body.style.background = "transparent";
  }
  if (!o.fijo && getComputedStyle(contenedor).position === "static") contenedor.style.position = "relative";
  contenedor.prepend(raiz);
  const ancho = () => (o.fijo ? innerWidth : raiz.clientWidth);
  const alto = () => (o.fijo ? innerHeight : raiz.clientHeight);

  /* ---------- 1) Nebulosas ---------- */
  if (o.nebulosa) {
    const neb = document.createElement("div");
    Object.assign(neb.style, { position: "absolute", inset: "0", background:
      "radial-gradient(ellipse 60% 50% at 25% 20%, oklch(0.52 0.26 264 / 0.18) 0%, transparent 55%)," +
      "radial-gradient(ellipse 50% 60% at 80% 70%, oklch(0.62 0.20 300 / 0.14) 0%, transparent 55%)," +
      "radial-gradient(ellipse 70% 50% at 50% 110%, oklch(0.55 0.22 230 / 0.12) 0%, transparent 60%)" });
    raiz.appendChild(neb);
  }

  /* ---------- 2) Estrellas 3D ---------- */
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: q.aa, alpha: true, powerPreference: "high-performance" }); }
  catch (e) { console.warn("galaxia.js: WebGL no disponible", e); }

  const limpiezas = [];
  let raf = 0;

  if (renderer) {
    const escena = new THREE.Scene();
    const camara = new THREE.PerspectiveCamera(75, ancho() / alto(), 0.1, 1000);
    camara.position.z = 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, dprMax));
    renderer.setSize(ancho(), alto());
    Object.assign(renderer.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
    raiz.appendChild(renderer.domElement);

    const T = q.tex, c = document.createElement("canvas");
    c.width = c.height = T;
    const g = c.getContext("2d"), grd = g.createRadialGradient(T / 2, T / 2, 0, T / 2, T / 2, T / 2);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.25, "rgba(255,255,255,0.85)");
    grd.addColorStop(0.55, "rgba(255,255,255,0.2)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, T, T);
    const sprite = new THREE.CanvasTexture(c);

    const PROF = 70;
    const capas = [
      { n: 1400, size: 0.45, opacity: 0.95, speed: 0.018 },
      { n: 900,  size: 0.8,  opacity: 0.7,  speed: 0.010 },
      { n: 400,  size: 1.3,  opacity: 0.5,  speed: 0.006 },
    ].map(cfg => {
      const n = Math.round(cfg.n * mult);
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), color = new THREE.Color();
      for (let i = 0; i < n; i++) {
        pos[i * 3] = (Math.random() - 0.5) * PROF;
        pos[i * 3 + 1] = (Math.random() - 0.5) * PROF;
        pos[i * 3 + 2] = -Math.random() * PROF;
        color.set(o.colores[(Math.random() * o.colores.length) | 0]);
        col[i * 3] = color.r; col[i * 3 + 1] = color.g; col[i * 3 + 2] = color.b;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const mat = new THREE.PointsMaterial({
        size: cfg.size, map: sprite, vertexColors: true, alphaTest: 0.01, sizeAttenuation: true,
        transparent: true, opacity: cfg.opacity, blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const uTime = { value: 0 };
      // El avance se calcula en la GPU: la Z se "envuelve" con mod() y la estrella reaparece al fondo
      mat.onBeforeCompile = sh => {
        sh.uniforms.uTime = uTime;
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nuniform float uTime;")
          .replace("#include <begin_vertex>",
            `#include <begin_vertex>\ntransformed.z = mod(transformed.z + ${PROF.toFixed(1)} + uTime, ${(PROF + 1).toFixed(1)}) - ${PROF.toFixed(1)};`);
      };
      const puntos = new THREE.Points(geo, mat);
      escena.add(puntos);
      return { puntos, geo, mat, uTime, speed: cfg.speed * o.velocidad };
    });

    let mx = 0, my = 0, sy = window.scrollY;
    const onMouse = e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const onScroll = () => { sy = window.scrollY; };
    const onResize = () => {
      camara.aspect = ancho() / alto(); camara.updateProjectionMatrix();
      renderer.setSize(ancho(), alto());
    };
    if (o.parallaxRaton) addEventListener("mousemove", onMouse, { passive: true });
    if (o.parallaxScroll) addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onResize);

    const dibujar = () => {
      const s = o.parallaxScroll ? sy * 6e-4 : 0;
      capas.forEach(({ puntos, uTime, speed }, i) => {
        uTime.value += speed;
        puntos.rotation.z += 2e-4 * (i + 1);
        puntos.position.y = s * (i + 1) * 4;
      });
      camara.position.x += (mx * o.parallaxRaton - camara.position.x) * 0.03;
      camara.position.y += (-my * o.parallaxRaton - camara.position.y) * 0.03;
      camara.lookAt(0, 0, 0);
      renderer.render(escena, camara);
    };
    const bucle = () => { dibujar(); raf = requestAnimationFrame(bucle); };
    const onVis = () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf && !quieto) bucle();
    };
    if (quieto) dibujar(); else { bucle(); document.addEventListener("visibilitychange", onVis); }

    limpiezas.push(() => {
      cancelAnimationFrame(raf);
      removeEventListener("mousemove", onMouse); removeEventListener("scroll", onScroll);
      removeEventListener("resize", onResize); document.removeEventListener("visibilitychange", onVis);
      capas.forEach(({ geo, mat }) => { geo.dispose(); mat.dispose(); });
      sprite.dispose(); renderer.dispose();
    });
  }

  /* ---------- 3) Estrellas fugaces ---------- */
  if (o.fugaces && !quieto) {
    const cv = document.createElement("canvas");
    Object.assign(cv.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
    raiz.appendChild(cv);
    const ctx = cv.getContext("2d");
    const dpr = Math.min(devicePixelRatio || 1, dprMax);
    const ajustar = () => { cv.width = ancho() * dpr; cv.height = alto() * dpr; };
    ajustar(); addEventListener("resize", ajustar);
    const lista = [];
    let raf2 = 0;
    const nueva = () => {
      const v = (8 + Math.random() * 7) * dpr, a = Math.PI * (0.72 + Math.random() * 0.12);
      lista.push({ x: cv.width * (0.3 + Math.random() * 0.75), y: -50 * dpr + Math.random() * cv.height * 0.3,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v, len: (120 + Math.random() * 180) * dpr, life: 0, max: 60 + Math.random() * 40 });
    };
    const paso = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (Math.random() < (movil ? 0.012 : 0.018) && lista.length < (movil ? 2 : 3)) nueva();
      for (let i = lista.length - 1; i >= 0; i--) {
        const s = lista[i]; s.x += s.vx; s.y += s.vy; s.life++;
        const al = Math.min(1, s.life / 8) * Math.max(0, 1 - s.life / s.max);
        const m = Math.hypot(s.vx, s.vy), tx = s.x - (s.vx / m) * s.len, ty = s.y - (s.vy / m) * s.len;
        const gr = ctx.createLinearGradient(s.x, s.y, tx, ty);
        gr.addColorStop(0, `rgba(${o.colorFugaz},${0.9 * al})`); gr.addColorStop(1, `rgba(${o.colorFugaz},0)`);
        ctx.strokeStyle = gr; ctx.lineWidth = 2 * dpr; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
        if (s.life > s.max) lista.splice(i, 1);
      }
      raf2 = document.hidden ? 0 : requestAnimationFrame(paso);
    };
    const onVis2 = () => { if (!document.hidden && !raf2) paso(); };
    document.addEventListener("visibilitychange", onVis2);
    paso();
    limpiezas.push(() => {
      cancelAnimationFrame(raf2); removeEventListener("resize", ajustar);
      document.removeEventListener("visibilitychange", onVis2);
    });
  }

  // Devuelve una función para destruirlo (útil en React/Vue al desmontar)
  return () => { limpiezas.forEach(f => f()); raiz.remove(); };
}

/* Montaje automático: cualquier <div data-galaxia> en la página.
   Opciones por atributo: data-calidad="alta" data-fijo="false" data-fugaces="false" */
if (typeof document !== "undefined") {
  const montar = () => document.querySelectorAll("[data-galaxia]").forEach(el => {
    if (el.__galaxia) return;
    const d = el.dataset;
    el.__galaxia = crearGalaxia(el, {
      ...(d.calidad && { calidad: d.calidad }),
      ...(d.fijo && { fijo: d.fijo !== "false" }),
      ...(d.fugaces && { fugaces: d.fugaces !== "false" }),
      ...(d.velocidad && { velocidad: parseFloat(d.velocidad) }),
    });
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
}

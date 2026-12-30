"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { lentes, type Copy } from "@/lib/content";
import { crearEscena, type LensScene } from "@/lib/lensScene";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Hero({ t }: { t: Copy }) {
  const raiz = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const escena = useRef<LensScene | null>(null);
  const zoom = useRef(0);
  const pausa = useRef(0);
  const [activo, setActivo] = useState(0);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    let vivo = true;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    crearEscena(canvas.current!, lentes.map((l) => l.img), {
      quieto,
      fin: [0.902, 0.957, 0.941],
      listo: () => setListo(true),
      vivo: () => vivo,
    })
      .then((e) => {
        if (!vivo) return e?.destroy();
        escena.current = e;
        e?.zoom(zoom.current);
      })
      .catch((err) => console.warn("Portada sin WebGL:", err));

    // Los lentes cambian solos hasta que alguien elige un proyecto.
    const reloj = quieto
      ? 0
      : window.setInterval(() => {
          if (Date.now() < pausa.current || zoom.current > 0.02 || document.hidden) return;
          setActivo((i) => (i + 1) % lentes.length);
        }, 3200);
    return () => {
      vivo = false;
      clearInterval(reloj);
      escena.current?.destroy();
      escena.current = null;
    };
  }, []);

  useEffect(() => escena.current?.show(activo), [activo]);

  const elegir = (i: number) => {
    pausa.current = Date.now() + 9000;
    setActivo(i);
  };

  // CHINO -> NOCHI -> NOXHI
  const nombre = useCallback(() => {
    const el = raiz.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const no = q(".w-no")[0] as HTMLElement;
    const xhi = q(".w-xhi")[0] as HTMLElement;
    gsap.killTweensOf(q(".w-no, .w-xhi, .w-c, .w-x"));
    gsap.set([no, xhi], { clearProps: "transform" });
    const a = no.offsetWidth;
    const b = xhi.offsetWidth;
    gsap
      .timeline({ delay: 0.45 })
      .set(no, { x: b })
      .set(xhi, { x: -a })
      .set(q(".w-c"), { opacity: 1, yPercent: 0, rotate: 0 })
      .set(q(".w-x"), { opacity: 0, scale: 1.7, rotate: 24 })
      .to(no, { x: 0, duration: 0.75, ease: "expo.inOut" }, 0.55)
      .to(xhi, { x: 0, duration: 0.75, ease: "expo.inOut" }, 0.55)
      .to(q(".w-c"), { yPercent: 70, rotate: -28, opacity: 0, duration: 0.3, ease: "power3.in" }, 1.6)
      .to(q(".w-x"), { opacity: 1, scale: 1, rotate: 0, duration: 0.28, ease: "expo.out" }, 1.86)
      .add(() => escena.current?.flash(), 1.88);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        document.fonts.ready.then(nombre);
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: raiz.current, start: "top top", end: "22% top", scrub: true } })
          .to(".hero-texto", { autoAlpha: 0, yPercent: 12 }, 0)
          .to(".hero-sombra", { opacity: 0 }, 0);
        ScrollTrigger.create({
          trigger: raiz.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (s) => {
            zoom.current = gsap.utils.clamp(0, 1, (s.progress - 0.06) / 0.86);
            escena.current?.zoom(zoom.current);
          },
          // Siempre se entra al primer proyecto que sigue en la página.
          onToggle: (s) => s.isActive && s.progress > 0.02 && setActivo(0),
        });
        ScrollTrigger.create({
          trigger: raiz.current,
          start: "8% top",
          onEnter: () => setActivo(0),
        });
      });
    },
    { scope: raiz },
  );

  return (
    <header className="hero" ref={raiz} id="inicio">
      <div className="hero-fijo">
        <img className="hero-foto" src="/media/portada-azul.webp" alt={t.hero.alt} width={1086} height={1448} fetchPriority="high" />
        <canvas ref={canvas} className="hero-canvas" data-listo={listo} aria-hidden="true" />
        <div className="hero-sombra" aria-hidden="true" />
        <div className="hero-texto">
          <h1 className="nombre">
            <button type="button" onClick={nombre} aria-label="NOXHI" title={t.hero.repetir}>
              <span className="w-no" aria-hidden="true">NO</span>
              <span className="w-xhi" aria-hidden="true">
                <span className="w-cx">
                  <span className="w-x">X</span>
                  <span className="w-c" />
                </span>
                HI
              </span>
            </button>
          </h1>
          <div className="hero-lado">
            <p className="hero-frase">{t.hero.frase}</p>
            <nav aria-label={t.hero.lista}>
              <p className="hero-lista-t">{t.hero.lista}</p>
              <ul>
                {lentes.map((l, i) => (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      data-activo={i === activo}
                      onPointerEnter={() => elegir(i)}
                      onFocus={() => elegir(i)}
                    >
                      {l.nombre}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { contacto, copy, type Copy, type Lang } from "@/lib/content";
import { Hero } from "./Hero";
import { Music } from "./Music";
import { Flecha } from "./Flecha";
import { Projects } from "./Projects";

gsap.registerPlugin(ScrollTrigger);

function Lentes({ puestos }: { puestos: boolean }) {
  return (
    <svg className="ico-lentes" viewBox="0 0 64 26" aria-hidden="true">
      <g fill={puestos ? "currentColor" : "none"} stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
        <path d="M4 4h24l-2 11c-1 6-5 8-10 8S7 21 6 15z" />
        <path d="M36 4h24l-2 11c-1 6-5 8-10 8s-9-2-10-8z" />
        <path d="M28 7c3-2 5-2 8 0" fill="none" />
      </g>
    </svg>
  );
}

const enlaces = () =>
  [
    contacto.correo && { n: contacto.correo, h: `mailto:${contacto.correo}` },
    contacto.whatsapp && { n: "WhatsApp", h: `https://wa.me/${contacto.whatsapp}` },
    contacto.instagram && { n: "Instagram", h: contacto.instagram },
    contacto.linkedin && { n: "LinkedIn", h: contacto.linkedin },
    contacto.spotify && { n: "Spotify", h: contacto.spotify },
  ].filter(Boolean) as { n: string; h: string }[];

function Administrativo({ t, cerrar }: { t: Copy; cerrar: () => void }) {
  const { ad } = t;
  return (
    <div className="ad-hoja">
      <header>
        <div>
          <h1>{ad.titulo}</h1>
          <p>{ad.sub}</p>
        </div>
        <button type="button" className="ad-boton" onClick={cerrar} autoFocus>
          <Lentes puestos={false} /> {t.nav.poner}
        </button>
      </header>
      <p className="ad-intro">{ad.p}</p>
      <table>
        <thead><tr>{ad.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {ad.filas.map((f) => (
            <tr key={f[0]}>
              {f.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i} data-col={ad.cols[i]}>{c}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
      <h2>{ad.musica}</h2>
      <p>{ad.musicaP}</p>
      <h2>{t.nav.contacto}</h2>
      <ul>{enlaces().map((e) => <li key={e.n}><a href={e.h}>{e.n}</a></li>)}</ul>
      <p className="ad-firma">{ad.firma}</p>
    </div>
  );
}

export function Site() {
  const [lang, setLang] = useState<Lang>("es");
  const [puestos, setPuestos] = useState(true);
  const lenis = useRef<Lenis | null>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const mundo = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const barra = useRef<HTMLElement>(null);
  const t = copy[lang];

  useEffect(() => {
    const guardado = localStorage.getItem("idioma");
    const quiere = guardado ?? (navigator.language.startsWith("es") ? "es" : "en");
    if (quiere === "en") setLang("en");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    ScrollTrigger.refresh();
  }, [lang]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const tic = (s: number) => l.raf(s * 1000);
    gsap.ticker.add(tic);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tic);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // La barra toma los colores de la sección que tiene debajo; se esconde al bajar y vuelve al subir.
  useEffect(() => {
    const nav = barra.current!;
    const secciones = [...document.querySelectorAll<HTMLElement>(".hero, main > section, .al, .mu, .co")];
    const colores = new Map(secciones.map((s) => [s, getComputedStyle(s)] as const));
    let antes = scrollY;
    const mirar = () => {
      const y = scrollY;
      const abajo = y > antes + 2;
      const arriba = y < antes - 2;
      const actual = secciones.find((s) => { const r = s.getBoundingClientRect(); return r.top <= 32 && r.bottom > 32; });
      if (actual) {
        const portada = actual.classList.contains("hero");
        nav.style.setProperty("--nf", portada ? (y > innerHeight * 0.3 ? "var(--tinta)" : "transparent") : colores.get(actual)!.backgroundColor);
        nav.style.setProperty("--nc", portada ? "#fff" : colores.get(actual)!.color);
      }
      if (y < 80 || arriba) nav.dataset.oculta = "false";
      else if (abajo) nav.dataset.oculta = "true";
      if (abajo || arriba) antes = y;
    };
    mirar();
    addEventListener("scroll", mirar, { passive: true });
    return () => removeEventListener("scroll", mirar);
  }, []);

  const cambiar = useCallback((poner: boolean) => {
    const rapido = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.01 : 0.9;
    document.querySelector<HTMLVideoElement>("#clip")?.pause();
    if (!poner) {
      setPuestos(false);
      lenis.current?.stop();
      document.documentElement.style.overflow = "hidden";
      requestAnimationFrame(() => {
        // Los lentes se levantan: el mundo oscuro sube y queda la hoja.
        gsap.fromTo(hoja.current, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: rapido, ease: "expo.inOut" });
      });
    } else {
      gsap.to(hoja.current, {
        clipPath: "inset(100% 0% 0% 0%)",
        duration: rapido,
        ease: "expo.inOut",
        onComplete: () => {
          setPuestos(true);
          document.documentElement.style.overflow = "";
          lenis.current?.start();
          boton.current?.focus({ preventScroll: true });
        },
      });
    }
  }, []);

  useEffect(() => {
    if (puestos) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cambiar(true);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [puestos, cambiar]);

  const idioma = () => {
    const n: Lang = lang === "es" ? "en" : "es";
    localStorage.setItem("idioma", n);
    setLang(n);
  };

  const canales = enlaces();
  const sinCorreo = !contacto.correo && !contacto.whatsapp;

  return (
    <>
      <div ref={mundo} inert={!puestos}>
        <a className="saltar" href="#proyectos">{t.nav.saltar}</a>
        <nav className="barra" ref={barra} aria-label="NOXHI">
          <a href="#inicio" className="barra-n">NOXHI</a>
          <span className="barra-l">
            <a href="#proyectos">{t.nav.proyectos}</a>
            <a href="#musica">{t.nav.musica}</a>
            <a href="#contacto">{t.nav.contacto}</a>
          </span>
          <button type="button" onClick={idioma} lang={lang === "es" ? "en" : "es"} aria-label={lang === "es" ? "Switch to English" : "Cambiar a español"}>
            {lang === "es" ? "EN" : "ES"}
          </button>
          <button type="button" ref={boton} onClick={() => cambiar(false)} aria-label={t.nav.quitar}>
            <Lentes puestos /> <span className="barra-q">{t.nav.quitar}</span>
          </button>
        </nav>

        <Hero t={t} />
        <Projects t={t} />

        <section className="al" id="noxhi">
          <div className="al-texto">
            <h2>{t.alter.titulo}</h2>
            <p>{t.alter.p1}</p>
            <p>{t.alter.p2}</p>
            <p>{t.alter.p3}</p>
            <button type="button" className="boton" onClick={() => cambiar(false)}>{t.alter.boton}</button>
          </div>
          <div className="al-foto"><img src="/media/tinta.webp" alt={t.alter.alt} width={1080} height={1400} loading="lazy" /></div>
        </section>

        <Music t={t} />

        <footer className="co" id="contacto">
          <h2>{t.co.titulo}</h2>
          <p className="grande">{t.co.p}</p>
          <ul>
            {canales.map((e) => (
              <li key={e.n}><a href={e.h} target={e.h.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{e.n} <Flecha /></a></li>
            ))}
          </ul>
          {sinCorreo && process.env.NODE_ENV === "development" && <p className="aviso">{t.co.falta}</p>}
          <p className="co-lema">{t.co.lema}</p>
        </footer>
      </div>

      {!puestos && (
        <div className="ad" ref={hoja} role="dialog" aria-modal="true" aria-label={t.ad.titulo} data-lenis-prevent>
          <Administrativo t={t} cerrar={() => cambiar(true)} />
        </div>
      )}
    </>
  );
}

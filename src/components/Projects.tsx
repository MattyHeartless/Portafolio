"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Copy } from "@/lib/content";
import { Flecha } from "./Flecha";
import { DigiMenu } from "./DigiMenu";
import { Mimic } from "./Mimic";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const pantallas = ["/media/lp-paso-1.webp", "/media/lp-paso-2.webp", "/media/lp-paso-3.webp", "/media/lp-paso-4.webp"];

/** Video sin sonido que solo corre mientras se ve; con movimiento reducido queda quieto y con controles. */
function Grabacion({ src, movil, poster, posterMovil, ...resto }: { src: string; movil?: string; poster?: string; posterMovil?: string; className: string; "aria-label": string; width: number; height: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    const chico = matchMedia("(max-width: 860px)").matches;
    if (chico && posterMovil) v.poster = posterMovil;
    v.src = chico && movil ? movil : src;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.controls = true;
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => (v.controls = true));
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [src, movil, posterMovil]);
  return <video ref={ref} poster={poster} muted loop playsInline preload="none" {...resto} />;
}

function Lavanderia({ t }: { t: Copy }) {
  const raiz = useRef<HTMLElement>(null);
  const [paso, setPaso] = useState(0);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".lp-paso").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 58%",
          end: "bottom 58%",
          onToggle: (s) => s.isActive && setPaso(i),
        });
      });
      gsap.fromTo(
        ".lp-ruta i",
        { scaleY: 0 },
        { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".lp-pasos", start: "top 58%", end: "bottom 58%", scrub: true } },
      );
    },
    { scope: raiz },
  );

  return (
    <section className="lp" id="lavanderia" ref={raiz}>
      <div className="lp-cabeza">
        <h2>Lavandería Pro</h2>
        <p className="grande">{t.lp.frase}</p>
        <p>{t.lp.intro}</p>
      </div>
      <div className="lp-cuerpo">
        <div className="lp-tel-caja">
          <div className="tel">
            {pantallas.map((src, i) => (
              <img key={i} src={src} alt={i === paso ? t.lp.altApp : ""} data-activo={i === paso} width={780} height={1688} loading="lazy" />
            ))}
          </div>
        </div>
        <ol className="lp-pasos">
          <li className="lp-ruta" aria-hidden="true"><i /></li>
          {t.lp.pasos.map((p, i) => (
            <li className="lp-paso" key={p.t} data-activo={i === paso}>
              <h3>{p.t}</h3>
              <p>{p.d}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="lp-web">
        {t.lp.web.map(([img, pie]) => (
          <figure key={img}>
            <img src={`/media/${img}.webp`} alt="" width={1800} height={1125} loading="lazy" />
            <figcaption>{pie}</figcaption>
          </figure>
        ))}
      </div>
      <div className="lp-pide">
        <img src="/media/lp-bolsa.webp" alt={t.lp.alt} width={1122} height={1402} loading="lazy" />
        <div>
          <p className="grande">{t.lp.pide}</p>
          <a className="boton" href="#contacto">{t.lp.boton}</a>
        </div>
      </div>
    </section>
  );
}

function BienHelodias({ t }: { t: Copy }) {
  return (
    <section className="bh" id="bienhelodias">
      <h2>Bien Helodias</h2>
      <figure className="bh-show">
        <Grabacion className="bh-show-v" src="/media/bh-show.mp4" movil="/media/bh-show-m.mp4" poster="/media/bh-show.webp" posterMovil="/media/bh-show-m.webp" aria-label={t.bh.altShow} width={1280} height={800} />
        <figcaption>{t.bh.show}</figcaption>
      </figure>
      <div className="bh-escena">
        <img className="bh-panel" src="/media/bh-panel.webp" alt={t.bh.altPanel} width={1664} height={820} loading="lazy" />
        <Grabacion className="bh-tienda" src="/media/bh-tienda.mp4" aria-label={t.bh.altTienda} width={496} height={944} />
      </div>
      <div className="bh-texto">
        <div>
          <p className="grande">{t.bh.frase}</p>
          <p>{t.bh.d}</p>
        </div>
        <dl>
          {t.bh.partes.map(([a, b]) => (
            <div key={a}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Foodies({ t }: { t: Copy }) {
  return (
    <section className="fd" id="foodies">
      <div className="fd-texto">
        <h2>Foodies</h2>
        <p className="grande">{t.fd.frase}</p>
        <p>{t.fd.d}</p>
        <a className="boton" href="https://foodiesmx.com" target="_blank" rel="noreferrer">
          {t.fd.boton} <Flecha />
        </a>
      </div>
      <div className="fd-escena">
        <img className="fd-web" src="/media/fd-inicio.webp" alt={t.fd.alt} width={1600} height={1000} loading="lazy" />
        <img className="fd-movil" src="/media/fd-movil.webp" alt="" width={780} height={1688} loading="lazy" />
      </div>
    </section>
  );
}

function OfficeWarfare({ t }: { t: Copy }) {
  const [modo, setModo] = useState(0);
  return (
    <section className="ow" id="officewarfare">
      <h2><img src="/media/ow-logo.webp" alt="Office Warfare" width={1250} height={270} loading="lazy" /></h2>
      <div className="ow-cuerpo">
        <div className="ow-pantalla">
          {t.ow.modos.map(([id, n], i) => (
            <img key={id} src={`/media/ow-${id}.webp`} alt={i === modo ? `${t.ow.alt}: ${n}` : ""} data-activo={i === modo} width={640} height={400} loading="lazy" />
          ))}
        </div>
        <div className="ow-lado">
          <p id="ow-lista">{t.ow.lista}</p>
          <ul aria-labelledby="ow-lista">
            {t.ow.modos.map(([id, n], i) => (
              <li key={id}>
                <button type="button" aria-pressed={i === modo} onClick={() => setModo(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setModo(i)}>
                  {n}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="ow-texto">
        <p className="grande">{t.ow.frase}</p>
        <p>{t.ow.d}</p>
      </div>
    </section>
  );
}

function Zombies({ t }: { t: Copy }) {
  const raiz = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          ".zt-fondo img",
          { scale: 1.25, xPercent: -5 },
          { scale: 1, xPercent: 0, ease: "none", scrollTrigger: { trigger: ".zt-fondo", start: "top bottom", end: "bottom bottom", scrub: true } },
        );
      });
    },
    { scope: raiz },
  );
  const [a0, a1, a2, a3] = t.zt.alts;
  return (
    <section className="zt" id="zombies" ref={raiz}>
      <div className="zt-fondo">
        <img src="/media/zt-fuego.webp" alt={a0} width={1600} height={900} loading="lazy" />
        <h2>Zombies TD</h2>
      </div>
      <div className="zt-texto">
        <p className="grande">{t.zt.frase}</p>
        <p>{t.zt.d}</p>
      </div>
      <div className="zt-tira">
        <img src="/media/zt-camioneta.webp" alt={a1} width={1500} height={960} loading="lazy" />
        <img src="/media/zt-gigante.webp" alt={a2} width={1500} height={850} loading="lazy" />
        <img src="/media/zt-ciudad.webp" alt={a3} width={1600} height={900} loading="lazy" />
      </div>
    </section>
  );
}

function Omega({ t }: { t: Copy }) {
  return (
    <section className="om" id="omega">
      <img src="/media/om-inicio.webp" alt={t.om.alt} width={1600} height={1048} loading="lazy" />
      <div>
        <h2>Omega Records</h2>
        <p>{t.om.frase}</p>
      </div>
    </section>
  );
}

export function Projects({ t }: { t: Copy }) {
  return (
    <main id="proyectos">
      <Lavanderia t={t} />
      <BienHelodias t={t} />
      <Foodies t={t} />
      <DigiMenu t={t} />
      <OfficeWarfare t={t} />
      <Zombies t={t} />
      <Mimic t={t} />
      <Omega t={t} />
    </main>
  );
}

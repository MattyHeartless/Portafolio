"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Copy } from "@/lib/content";
import { Flecha } from "./Flecha";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** El menú de Viuda Negra: un disco donde cada categoría es una pista. */
export function DigiMenu({ t }: { t: Copy }) {
  const raiz = useRef<HTMLElement>(null);
  const girando = useRef(false);
  const vuelta = useRef(0);
  const [pista, setPista] = useState(0);
  const { pistas } = t.dm;
  const actual = pistas[pista];

  const { contextSafe } = useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".dm-gira", { rotation: -70 }, { rotation: 70, ease: "none", scrollTrigger: { trigger: ".dm-menu", start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    },
    { scope: raiz },
  );

  // Mismos tiempos que el menú original: el brazo se levanta, el disco gira y entra la otra pista.
  const cambiar = contextSafe((dir: 1 | -1) => {
    if (girando.current) return;
    const sig = (pista + dir + pistas.length) % pistas.length;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setPista(sig);
    girando.current = true;
    vuelta.current += dir * 300;
    gsap
      .timeline({ onComplete: () => void (girando.current = false) })
      .to(".dm-pista", { autoAlpha: 0, x: dir * -28, duration: 0.24, ease: "power2.in" }, 0)
      .to(".dm-brazo", { rotation: 7, y: -8, duration: 0.18, ease: "power2.out", transformOrigin: "80% 26%" }, 0.2)
      .to(".dm-disco", { rotation: vuelta.current, duration: 0.7, ease: "power2.inOut" }, 0.2)
      .add(() => setPista(sig), 0.52)
      .set(".dm-pista", { x: dir * 28 }, 0.56)
      .to(".dm-brazo", { rotation: 0, y: 0, duration: 0.28, ease: "power2.inOut" }, 0.64)
      .to(".dm-pista", { autoAlpha: 1, x: 0, duration: 0.4, ease: "power3.out" }, 0.68);
  });

  return (
    <section className="dm" id="digimenu" ref={raiz}>
      <div className="dm-cabeza">
        <h2>DigiMenu</h2>
        <p className="grande">{t.dm.frase}</p>
      </div>
      <div className="dm-menu">
        <div className="dm-plato" aria-hidden="true" onClick={() => cambiar(1)}>
          <div className="dm-gira"><img className="dm-disco" src="/media/dm-disco.webp" alt="" width={1024} height={1024} loading="lazy" /></div>
          <img className="dm-brazo" src="/media/dm-brazo.webp" alt="" width={1100} height={733} loading="lazy" />
        </div>
        <div className="dm-lado">
          <p className="dm-viuda"><strong>Viuda Negra</strong> {t.dm.viuda}</p>
          <div className="dm-pista" aria-live="polite">
            <p className="dm-num">{t.dm.pista} {pista + 1}</p>
            <h3>{actual.n}</h3>
            <ul>
              {actual.platos.map(([n, d, precio]) => (
                <li key={n}>
                  <span><b>{n}</b>{d}</span>
                  <strong>{precio}</strong>
                </li>
              ))}
            </ul>
          </div>
          <div className="dm-botones">
            <button type="button" onClick={() => cambiar(-1)}>{t.dm.antes}</button>
            <button type="button" onClick={() => cambiar(1)}>{t.dm.sigue}</button>
            <a className="boton" href="https://digimenus.cc/viuda-negra/animated" target="_blank" rel="noreferrer">
              {t.dm.boton} <Flecha />
            </a>
          </div>
        </div>
      </div>
      <div className="dm-panel">
        <div>
          <p className="grande">{t.dm.panel}</p>
          <p>{t.dm.d}</p>
        </div>
        <img src="/media/dm-panel-2.webp" alt={t.dm.alt} width={1600} height={1000} loading="lazy" />
      </div>
    </section>
  );
}

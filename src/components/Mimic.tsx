"use client";

import { useEffect, useRef, useState } from "react";
import type { Copy } from "@/lib/content";
import { Flecha } from "./Flecha";

/** Los cinco sonidos originales del juego: se tocan aquí mismo y los personajes reaccionan. */
export function Mimic({ t }: { t: Copy }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [suena, setSuena] = useState(-1);
  const [toco, setToco] = useState(false);

  useEffect(() => () => audio.current?.pause(), []);

  const tocar = (i: number) => {
    // Si el videoclip va sonando, se calla para que se oiga el reto.
    document.querySelectorAll<HTMLMediaElement>("video, audio").forEach((m) => !m.muted && m.pause());
    const a = (audio.current ??= new Audio());
    a.src = `/media/ml-${t.ml.sonidos[i][0]}.mp3`;
    a.volume = 0.7;
    a.onended = () => {
      setSuena(-1);
      setToco(true);
    };
    a.onerror = () => setSuena(-1);
    setSuena(i);
    a.play().catch(() => setSuena(-1));
  };

  return (
    <section className="ml" id="mimiclive" data-suena={suena >= 0}>
      <div className="ml-escena">
        <Micro />
        <h2>Mimic Live!</h2>
        <Bocina />
      </div>
      <p className="ml-aviso" aria-live="polite">{suena >= 0 ? t.ml.suena : toco ? t.ml.turno : t.ml.toca}</p>
      <ul className="ml-sonidos">
        {t.ml.sonidos.map(([id, n], i) => (
          <li key={id}>
            <button type="button" data-activo={i === suena} onClick={() => tocar(i)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" /></svg>
              {n}
            </button>
          </li>
        ))}
      </ul>
      <div className="ml-texto">
        <p className="grande">{t.ml.frase}</p>
        <div>
          <p>{t.ml.d}</p>
          <a className="boton" href="https://mimic.foodiesmx.com" target="_blank" rel="noreferrer">
            {t.ml.boton} <Flecha />
          </a>
        </div>
      </div>
      <ol className="ml-pasos">
        {t.ml.pasos.map(([img, pie]) => (
          <li key={img}>
            <img src={`/media/${img}.webp`} alt="" width={780} height={1140} loading="lazy" />
            <h3>{pie}</h3>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Micro() {
  return (
    <svg className="ml-muneco" viewBox="0 0 300 390" fill="none" aria-hidden="true">
      <path
        d="M136 248L87 319 53 315M182 248L218 322 252 316"
        stroke="#19251d"
        strokeWidth="13"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M95 158C30 138 26 198 47 216M205 163C267 118 273 171 254 190"
        stroke="#19251d"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <rect
        x="84"
        y="70"
        width="134"
        height="201"
        rx="64"
        fill="#8CDEC0"
        stroke="#19251d"
        strokeWidth="6"
      />
      <path
        d="M85 131H216M85 115H216M95 94H206"
        stroke="#19251d"
        strokeWidth="5"
      />
      <path d="M90 137H214V185C214 228 92 231 90 185V137Z" fill="#19251d" />
      <g className="ml-ojos">
        <ellipse cx="126" cy="161" rx="14" ry="18" fill="#FFFDF3" />
        <ellipse cx="173" cy="161" rx="14" ry="18" fill="#FFFDF3" />
        <ellipse cx="130" cy="164" rx="5" ry="8" fill="#19251d" />
        <ellipse cx="177" cy="164" rx="5" ry="8" fill="#19251d" />
      </g>
      <path
        d="M126 213C124 188 183 186 182 211L180 226C175 245 132 245 128 225Z"
        fill="#FF7448"
        stroke="#19251d"
        strokeWidth="5"
      />
      <path d="M151 210V238" stroke="#19251d" strokeWidth="4" />
      <path
        d="M65 62L51 44M95 45L91 21M225 64L243 44"
        stroke="#19251d"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M55 315L38 331H83M252 316L269 330H228"
        stroke="#19251d"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Bocina() {
  return (
    <svg className="ml-muneco" viewBox="0 0 310 370" fill="none" aria-hidden="true">
      <path
        d="M97 254L79 315 42 321M202 254L229 315 264 311"
        stroke="#19251d"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M70 139C19 91 20 146 38 160M229 127C274 73 294 130 278 151"
        stroke="#19251d"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M63 82L206 65 244 91V258L103 278 63 251V82Z"
        fill="#A5D8FB"
        stroke="#19251d"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M206 65V242L244 258M63 82L103 108V278M103 108L244 91"
        stroke="#19251d"
        strokeWidth="5"
      />
      <ellipse cx="174" cy="198" rx="45" ry="51" fill="#19251d" />
      <ellipse
        cx="174"
        cy="198"
        rx="26"
        ry="31"
        fill="#FF7448"
        stroke="#FFFDF3"
        strokeWidth="4"
      />
      <path
        d="M156 196C164 210 184 210 192 196"
        stroke="#19251d"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g className="ml-ojos">
        <ellipse
          cx="144"
          cy="132"
          rx="15"
          ry="20"
          fill="#FFFDF3"
          stroke="#19251d"
          strokeWidth="4"
        />
        <ellipse
          cx="192"
          cy="126"
          rx="15"
          ry="20"
          fill="#FFFDF3"
          stroke="#19251d"
          strokeWidth="4"
        />
        <ellipse cx="148" cy="136" rx="5" ry="8" fill="#19251d" />
        <ellipse cx="196" cy="130" rx="5" ry="8" fill="#19251d" />
      </g>
      <path
        d="M41 320L26 333H74M265 312L283 327H240"
        stroke="#19251d"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M250 50L265 31M276 68L296 61M223 37L226 13"
        stroke="#19251d"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </svg>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { contacto, sencillos, type Copy } from "@/lib/content";
import peaks from "@/lib/peaks.json";
import { Flecha } from "./Flecha";

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Music({ t }: { t: Copy }) {
  const seccion = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const onda = useRef<HTMLCanvasElement>(null);
  const audio = useRef<{ ctx: AudioContext; an: AnalyserNode; datos: Uint8Array<ArrayBuffer> } | null>(null);
  const [suena, setSuena] = useState(false);
  const [tiempo, setTiempo] = useState(0);
  const [dura, setDura] = useState(67);
  const [disco, setDisco] = useState<string | null>(null);

  const alternar = async () => {
    const v = video.current!;
    if (!v.paused) return v.pause();
    // El analizador se crea con el primer clic: antes el navegador no lo permite.
    if (!audio.current) {
      const ctx = new AudioContext();
      const an = ctx.createAnalyser();
      an.fftSize = 512;
      an.smoothingTimeConstant = 0.78;
      ctx.createMediaElementSource(v).connect(an).connect(ctx.destination);
      audio.current = { ctx, an, datos: new Uint8Array(an.frequencyBinCount) };
    }
    await audio.current.ctx.resume();
    setDisco(null);
    await v.play();
  };

  const abrir = (id: string) => {
    video.current?.pause();
    setDisco((d) => (d === id ? null : id));
  };

  useEffect(() => {
    const c = onda.current!;
    const x = c.getContext("2d")!;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const dibujar = () => {
      raf = 0;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, h);
      const v = video.current!;
      const avance = v.duration ? v.currentTime / v.duration : 0;
      const activo = !v.paused && !!audio.current;
      let bajo = 0;
      if (activo) {
        const { an, datos } = audio.current!;
        an.getByteFrequencyData(datos);
        for (let i = 1; i < 9; i++) bajo += datos[i];
        bajo /= 8 * 255;
      }
      const n = w < 700 ? 110 : 220;
      const salto = peaks.length / n;
      const paso = w / n;
      for (let i = 0; i < n; i++) {
        const p = i / n;
        let a = 0.06 + peaks[Math.floor(i * salto)] * 0.62;
        if (activo && !quieto) {
          // Cerca del punto que suena, las barras siguen el espectro en vivo.
          const cerca = Math.exp(-Math.pow((p - avance) * 9, 2));
          const f = audio.current!.datos[Math.min(120, 2 + Math.floor(Math.abs(p - avance) * 260))] / 255;
          a = Math.min(1, a * (1 + bajo * 0.3) + cerca * f * 0.5);
        }
        const alto = Math.max(2, a * h);
        x.fillStyle = p <= avance && avance > 0 ? "#ff7a1a" : "#bfe0ee";
        x.fillRect(i * paso, (h - alto) / 2, Math.max(1, paso * 0.55), alto);
      }
      seccion.current?.style.setProperty("--bajo", quieto ? "0" : bajo.toFixed(3));
      if (activo) raf = requestAnimationFrame(dibujar);
    };
    const pedir = () => { if (!raf) raf = requestAnimationFrame(dibujar); };
    const v = video.current!;
    const eventos = ["play", "pause", "seeked", "loadedmetadata"] as const;
    eventos.forEach((e) => v.addEventListener(e, pedir));
    const ro = new ResizeObserver(pedir);
    ro.observe(c);
    // Si la sección queda lejos, la canción se detiene.
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); }, { rootMargin: "60% 0px" });
    io.observe(seccion.current!);
    pedir();
    return () => {
      cancelAnimationFrame(raf);
      eventos.forEach((e) => v.removeEventListener(e, pedir));
      ro.disconnect();
      io.disconnect();
      audio.current?.ctx.close();
      audio.current = null;
    };
  }, []);

  const elegido = sencillos.find((s) => s.id === disco);

  return (
    <section className="mu" id="musica" ref={seccion}>
      <div className="mu-cabeza">
        <h2>{t.mu.titulo}</h2>
        <p className="grande">{t.mu.p}</p>
      </div>

      <div className="mu-clip">
        <div className="mu-video">
          <video
            id="clip"
            ref={video}
            src="/media/desesperacion.mp4"
            poster="/media/desesperacion.webp"
            playsInline
            preload="metadata"
            width={540}
            height={960}
            aria-label={`${t.mu.clip}, ${t.mu.clipD}`}
            onPlay={() => setSuena(true)}
            onPause={() => setSuena(false)}
            onTimeUpdate={(e) => setTiempo(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDura(e.currentTarget.duration)}
          />
        </div>
        <div className="mu-control">
          <h3>{t.mu.clip}</h3>
          <p>{t.mu.clipD}</p>
          <div className="mu-onda">
            <canvas ref={onda} aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={dura}
              step={0.1}
              value={tiempo}
              aria-label={t.mu.barra}
              aria-valuetext={reloj(tiempo)}
              onChange={(e) => {
                video.current!.currentTime = +e.target.value;
                setTiempo(+e.target.value);
              }}
            />
          </div>
          <div className="mu-botones">
            <button type="button" className="boton mu-play" onClick={alternar} aria-label={suena ? t.mu.pausa : t.mu.play}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {suena ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M6 3.5v17L21 12z" />}
              </svg>
            </button>
            <span className="mu-tiempo">{reloj(tiempo)} / {reloj(dura)}</span>
          </div>
        </div>
      </div>

      <h3 className="mu-sub">{t.mu.sencillos}</h3>
      <ul className="mu-discos">
        {sencillos.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => abrir(s.id)} aria-expanded={disco === s.id} aria-label={`${t.mu.escuchar} ${s.titulo}`}>
              <img src={s.img} alt="" width={640} height={640} loading="lazy" />
              <strong>{s.titulo}</strong>
              <span>{s.con ? `${t.mu.con} ${s.con}, ` : ""}{s.anio}</span>
            </button>
          </li>
        ))}
      </ul>
      {elegido && (
        <div className="mu-spotify">
          <iframe title={`Spotify: ${elegido.titulo}`} src={`https://open.spotify.com/embed/album/${elegido.id}?theme=0`} height={152} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
          <button type="button" className="enlace" onClick={() => setDisco(null)}>{t.mu.cerrar}</button>
        </div>
      )}

      <div className="mu-mas">
        <div>
          <h3>{t.mu.eps}</h3>
          <ul>
            {t.mu.epLista.map(([n, d]) => <li key={n}><strong>{n}</strong> <span>{d}</span></li>)}
          </ul>
        </div>
        <div>
          <h3>{t.mu.pronto}</h3>
          <ul>
            {t.mu.prontoLista.map((n) => <li key={n}><strong>{n}</strong></li>)}
          </ul>
        </div>
        <a className="boton" href={contacto.spotify} target="_blank" rel="noreferrer">{t.mu.spotify} <Flecha /></a>
      </div>
    </section>
  );
}

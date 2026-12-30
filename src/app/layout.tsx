import type { Metadata, Viewport } from "next";
import { Londrina_Solid, Public_Sans, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const titulo = Londrina_Solid({ weight: ["400", "900"], subsets: ["latin"], variable: "--f-titulo" });
const texto = Schibsted_Grotesk({ subsets: ["latin"], variable: "--f-texto" });
const oficio = Public_Sans({ subsets: ["latin"], variable: "--f-oficio" });

export const metadata: Metadata = {
  metadataBase: new URL("https://noxhi.com"),
  alternates: { canonical: "/" },
  title: "NOXHI: software, videojuegos y música",
  description: "Portafolio de NOXHI (Jair Mancilla), de Guadalajara: Lavandería Pro, Bien Helodias, Foodies, Office Warfare, Zombies TD y su música.",
  openGraph: { title: "NOXHI", description: "Software, videojuegos y música desde Guadalajara.", type: "website", url: "/", siteName: "NOXHI", locale: "es_MX", images: [{ url: "/compartir.jpg", width: 1200, height: 630, alt: "NOXHI con un zombi reflejado en los lentes" }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#090b0c" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${titulo.variable} ${texto.variable} ${oficio.variable}`}>
      <body>{children}</body>
    </html>
  );
}

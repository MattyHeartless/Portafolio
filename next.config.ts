import type { NextConfig } from "next";

// Sitio 100 % estático: `npm run build` deja todo en /out, listo para subirse a cualquier hosting.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  devIndicators: false,
};

export default config;

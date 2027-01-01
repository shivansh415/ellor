import type { NextConfig } from 'next';

const config: NextConfig = {
  // English and Arabic are two root layouts, so a wrong address needs a page of its own (app/global-not-found.tsx)
  experimental: { globalNotFound: true },
  turbopack: { root: __dirname },
  // the client's design board: the real site in a desktop and a phone frame
  rewrites: async () => [{ source: '/screens', destination: '/screens/index.html' }],
  // Hero pictures never change in place: a new set goes in a new folder (v2, v3...).
  headers: async () => [
    { source: '/hero/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  ],
};

export default config;

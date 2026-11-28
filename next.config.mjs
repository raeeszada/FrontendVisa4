/** @type {import('next').NextConfig} */
const BACKEND = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

export default {
  reactStrictMode: true,
  // The browser only talks to Next.js. /api/* is forwarded to the Python backend, so cookies stay same-origin.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${BACKEND}/api/:path*` }];
  },
};

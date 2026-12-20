import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { buildGatedCalendarResponse, parseSafeTzOffset } from './src/shared/calendarGate.ts';
import { handleDevtoProxy } from './src/shared/devtoProxy.ts';

async function resolveCloudflareTraceTime(): Promise<{
  date: Date;
  source: 'cloudflare-trace' | 'server-utc';
}> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch('https://api.cloudflare.com/cdn-cgi/trace', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const text = await res.text();
      const tsLine = text.split('\n').find((l) => l.startsWith('ts='));
      if (tsLine) {
        const epochSec = parseFloat(tsLine.slice(3));
        if (Number.isFinite(epochSec) && epochSec > 0) {
          return { date: new Date(epochSec * 1000), source: 'cloudflare-trace' };
        }
      }
    }
  } catch {
    // Fallback to local Node server UTC clock if offline
  }
  return { date: new Date(), source: 'server-utc' };
}

function localCloudflarePagesFunctions(): Plugin {
  return {
    name: 'local-cloudflare-pages-functions',
    configureServer(server) {
      server.middlewares.use('/api/calendar-day', async (req, res) => {
        const { date, source } = await resolveCloudflareTraceTime();
        const url = new URL(req.url || '/', 'http://localhost:5173');
        const tzOffset = parseSafeTzOffset(url.searchParams.get('tzOffset'));
        const payload = buildGatedCalendarResponse(date, source, tzOffset);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(payload));
      });
      server.middlewares.use('/api/devto', async (req, res) => {
        const host = req.headers.host || 'localhost:5173';
        const origin = `http://${host}`;
        const { status, contentType, body } = await handleDevtoProxy(req.url || '/', origin);
        res.statusCode = status;
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(body);
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localCloudflarePagesFunctions()],
});

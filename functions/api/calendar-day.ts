import { buildGatedCalendarResponse, parseSafeTzOffset } from '../../src/shared/calendarGate';

interface CfPagesContext {
  request: Request & { cf?: { timezone?: string; country?: string } };
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  // Cloudflare edge server UTC time (never trusting client device clock)
  const serverNow = new Date();
  const url = new URL(context.request.url);
  const tzOffset = parseSafeTzOffset(url.searchParams.get('tzOffset'));
  const payload = buildGatedCalendarResponse(serverNow, 'cloudflare-edge', tzOffset);

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'CDN-Cache-Control': 'no-store',
      'X-Calendar-Source': context.request.cf?.country
        ? `cloudflare-edge-${context.request.cf.country}`
        : 'cloudflare-edge',
    },
  });
}

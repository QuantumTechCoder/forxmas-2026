import { buildGatedCalendarResponse } from '../../src/shared/calendarGate';

interface CfPagesContext {
  request: Request & { cf?: { timezone?: string; country?: string } };
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  // Cloudflare edge server UTC time (never trusting client device clock)
  const serverNow = new Date();
  const payload = buildGatedCalendarResponse(serverNow, 'cloudflare-edge');

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Calendar-Source': context.request.cf?.country
        ? `cloudflare-edge-${context.request.cf.country}`
        : 'cloudflare-edge',
    },
  });
}

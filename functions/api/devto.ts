import { handleDevtoProxy } from '../../src/shared/devtoProxy';

interface CfPagesContext {
  request: Request;
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const reqOrigin = new URL(context.request.url).origin;
  const { status, contentType, body } = await handleDevtoProxy(context.request.url, reqOrigin);
  return new Response(body, {
    status,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
      'CDN-Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

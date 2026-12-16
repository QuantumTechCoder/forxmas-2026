import { handleDevtoProxy } from '../../src/shared/devtoProxy';

interface CfPagesContext {
  request: Request;
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { status, contentType, body } = await handleDevtoProxy(context.request.url);
  return new Response(body, {
    status,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
    },
  });
}

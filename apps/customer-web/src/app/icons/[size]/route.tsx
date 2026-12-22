import { ICON_SIZES, iconResponse } from '@dabba/ui/pwa/server';

export async function GET(
  _request: Request,
  context: { params: Promise<{ size: string }> },
): Promise<Response> {
  const { size } = await context.params;
  const px = Number(size);
  if (!ICON_SIZES.some((allowed) => allowed === px)) {
    return new Response('Not found', { status: 404 });
  }
  return iconResponse(px, 'D');
}

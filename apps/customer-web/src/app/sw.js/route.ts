import { serviceWorkerResponse } from '@dabba/ui/pwa/server';

export function GET(): Response {
  return serviceWorkerResponse('customer');
}

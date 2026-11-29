import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const rawUrl = req.url || '/';
  const [pathname, search = ''] = rawUrl.split('?');
  const normalizedPath = pathname.replace(/\/+$/, '');

  if (normalizedPath === '/api/index' || normalizedPath === '/api/index.ts') {
    const params = new URLSearchParams(search);
    const apiPath = (params.get('__api_path') || '').replace(/^\/+/, '');
    params.delete('__api_path');
    const remainingQuery = params.toString();
    req.url = `/api/${apiPath}${remainingQuery ? `?${remainingQuery}` : ''}`;
  }

  return app(req as any, res as any);
}

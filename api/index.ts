import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server';

function sendJsonError(res: ServerResponse, statusCode: number, message: string) {
  if (res.headersSent) return;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(
    JSON.stringify({
      status: 'error',
      error: message,
      message,
    })
  );
}

export default function handler(req: IncomingMessage, res: ServerResponse) {
  try {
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
  } catch (err: any) {
    console.error('Vercel handler fatal error:', err);
    sendJsonError(res, 500, err?.message || 'Unexpected server error.');
  }
}

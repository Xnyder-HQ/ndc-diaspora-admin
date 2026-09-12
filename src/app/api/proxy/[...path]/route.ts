import { NextRequest, NextResponse } from 'next/server';

const TARGET = process.env.NEXT_PUBLIC_API_PROXY_TARGET || process.env.API_URL || '';
const API_KEY = process.env.NEXT_PUBLIC_API_PROXY_KEY || process.env.API_KEY || '';

async function handler(req: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const url = `${TARGET}/${path.join('/')}${req.nextUrl.search}`;

  const headers = new Headers();
  headers.set('ngrok-skip-browser-warning', 'true');
  headers.set('content-type', req.headers.get('content-type') ?? 'application/json');
  if (API_KEY) headers.set('ndc-diaspora-access-key', API_KEY);

  const token = req.headers.get('ndc-diaspora-access-token');
  if (token) headers.set('ndc-diaspora-access-token', token);

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const body = hasBody ? await req.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(url, { method: req.method, headers, body });

    const resHeaders = new Headers(upstream.headers);
    resHeaders.delete('content-encoding');
  resHeaders.delete('content-length');
  resHeaders.delete('transfer-encoding');

    return new NextResponse(upstream.body, {
      status: upstream.status,
      headers: resHeaders,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: `Upstream unreachable: ${err?.message ?? 'unknown error'}` },
      { status: 502 }
    );
  }
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const DELETE = handler;
export const PATCH = handler;
export const OPTIONS = handler;

import process from 'node:process';
import { json } from '@sveltejs/kit';

const API = (process.env.API_URL ?? 'http://localhost:3000').replace(/\/+$/, '') + '/api';
const COOKIE = 'arcade_session';

/** @type {import('./$types').RequestHandler} */
async function proxy({ request, params, cookies, fetch, url }) {
  const path = params.path;
  const method = request.method;

  const allowed =
    /^dice\/(ticket|scores|rooms\/[a-f0-9]{12})$/.test(path) ||
    /^auth\/(signup|login|logout|me)$/.test(path) ||
    /^games(?:\/[a-f0-9]{24}(?:\/(?:players|shots))?)?$/.test(path) ||
    (path === 'games/finished' && method === 'GET');

  if (!allowed) {
    return json({ error: 'Not found' }, { status: 404 });
  }

  if (method !== 'GET' && method !== 'HEAD') {
    if (request.headers.get('origin') !== url.origin) {
      return json({ error: 'Invalid origin' }, { status: 403 });
    }
  }

  const token = cookies.get(COOKIE);
  const headers = new Headers();

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const contentType = request.headers.get('content-type');

  if (contentType) {
    headers.set('Content-Type', contentType);
  }

  try {
    const response = await fetch(`${API}/${path}`, {
      method,
      headers,
      body:
        method === 'GET' || method === 'HEAD'
          ? undefined
          : await request.text()
    });

    const data = await response.json();

    if (
      path === 'auth/login' &&
      response.ok &&
      data.token
    ) {
      cookies.set(COOKIE, data.token, {
        path: '/',
        httpOnly: true,
        sameSite: 'lax',
        secure: url.protocol === 'https:',
        maxAge: 60 * 60 * 24 * 7
      });

      delete data.token;
    }

    if (
      path === 'auth/logout' &&
      response.ok
    ) {
      cookies.delete(COOKIE, { path: '/' });
    }

    if (
      path === 'auth/me' &&
      response.status === 401
    ) {
      cookies.delete(COOKIE, { path: '/' });
    }

    return json(data, {
      status: response.status,
      headers: {
        'Cache-Control': 'no-store'
      }
    });

  } catch {
    return json(
      { error: 'Unable to connect to the game server' },
      { status: 502 }
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;

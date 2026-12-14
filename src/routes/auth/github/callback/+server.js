import { redirect, error } from '@sveltejs/kit';

export async function GET({ cookies, url, fetch }) {
  const expected = cookies.get('github_oauth_state');

  cookies.delete('github_oauth_state', {
    path: '/auth/github'
  });

  const code = url.searchParams.get('code');

  if (!expected || expected !== url.searchParams.get('state') || !code) {
    error(400, 'Invalid or cancelled GitHub authorization');
  }

  const api = (process.env.API_URL || 'http://localhost:3000')
    .replace(/\/+$/, '');

  const response = await fetch(`${api}/api/auth/github`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ code })
  });

  const data = await response.json();

  if (!response.ok || !data.token) {
    console.error('GitHub login failed:', response.status, data.error);
    error(502, 'GitHub login failed. Check server terminal.');
  }

  cookies.set('arcade_session', data.token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: url.protocol === 'https:',
    maxAge: 7 * 86400
  });

  redirect(303, '/games/liarsdice');
}
import { randomBytes } from 'node:crypto';
import process from 'node:process';
import { redirect, error } from '@sveltejs/kit';

export function GET({ cookies, url }) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const redirectUri = process.env.GITHUB_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    error(503, 'GitHub login not configured');
  }

  const state = randomBytes(32).toString('hex');

  cookies.set('github_oauth_state', state, {
    path: '/auth/github',
    httpOnly: true,
    sameSite: 'lax',
    secure: url.protocol === 'https:',
    maxAge: 600
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    state
  });

  redirect(
    303,
    `https://github.com/login/oauth/authorize?${params}`,
    { external: true }
  );
}
/** @type {import('./$types').LayoutServerLoad} */
export async function load({ cookies, fetch, depends }) {
  depends('app:auth');

  const token = cookies.get('arcade_session');

  if (!token) {
    return { user: null };
  }

  try {
    const response = await fetch('/api/auth/me');

    if (!response.ok) {
      return { user: null };
    }

    const data = await response.json();

    return {
      user: data.user ?? null
    };
  } catch {
    return { user: null };
  }
}

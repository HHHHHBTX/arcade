
<script>
  import { goto } from '$app/navigation';

  let email = $state('');
  let password = $state('');
  let busy = $state(false);
  let error = $state('');

  async function login() {
    if (busy) return;

    busy = true;
    error = '';

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      await goto('/games/battleship', {
        invalidateAll: true
      });

    } catch (e) {
      error = e instanceof Error
        ? e.message
        : 'Login failed';
    } finally {
      busy = false;
    }
  }
</script>

<svelte:head>
  <title>Login | Hang Liu's Arcade</title>
</svelte:head>

<main id="main-content" class="auth-page">
  <section class="auth-card">
    <h1>Welcome Back</h1>
    <p>Log in to your Arcade account.</p>

    {#if error}
      <p class="error" role="alert">{error}</p>
    {/if}

    <form onsubmit={e => {
      e.preventDefault();
      login();
    }}>
      <label for="email">Email address</label>

      <input
        id="email"
        type="email"
        bind:value={email}
        autocomplete="email"
        placeholder="you@example.com"
        required
      />

      <label for="password">Password</label>

      <input
        id="password"
        type="password"
        bind:value={password}
        autocomplete="current-password"
        placeholder="Enter your password"
        required
      />

      <button type="submit" disabled={busy}>
        {busy ? 'Please wait...' : 'Log In'}
      </button>
    </form>

    <a class="github-login" href="/auth/github">Sign in with GitHub</a>
    <p class="footer">
      Don't have an account?
      <a href="/register">Create an account</a>
    </p>
  </section>
</main>

<style>
  .github-login { display:block; text-align:center; margin-top:16px; padding:14px; border-radius:8px; background:#24292f; color:white; text-decoration:none; }
  .auth-page {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    width: 100%;
    min-height: 70vh;
    padding: 60px 20px;
    box-sizing: border-box;
    background: #f5f7fa;
  }

  .auth-card {
    width: 100%;
    max-width: 440px;
    padding: 32px;
    box-sizing: border-box;
    background: white;
    border: 1px solid #dce3ed;
    border-radius: 14px;
    box-shadow: 0 4px 16px #1720330d;
    color: #172033;
  }

  h1 {
    color: #172033;
    margin: 0 0 12px;
    font-size: 2rem;
  }

  p {
    color: #475569;
    line-height: 1.5;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 24px;
  }

  label {
    font-weight: bold;
    color: #172033;
  }

  input {
    width: 100%;
    padding: 12px;
    box-sizing: border-box;
    border: 1px solid #b9c5d5;
    border-radius: 8px;
    background: white;
    color: #172033;
    font-size: 1rem;
  }

  button {
    margin-top: 12px;
    padding: 14px;
    background: #365c9a;
    color: white;
    border: 0;
    border-radius: 8px;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
  }

  button:hover {
    background: #274778;
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  input:focus-visible,
  button:focus-visible,
  a:focus-visible {
    outline: 3px solid #eab308;
    outline-offset: 2px;
  }

  .error {
    background: #fee2e2;
    color: #991b1b;
    padding: 12px;
    border-radius: 8px;
  }

  .footer {
    margin-top: 24px;
    text-align: center;
  }

  a {
    color: #365c9a;
    font-weight: bold;
  }
</style>

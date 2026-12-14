
<script>
  import favicon from '#lib/assets/favicon.svg';
  import { page } from '$app/state';

  /** @type {import('./$types').LayoutProps} */
  let { data, children } = $props();

  const links = [
    { name: 'Home', path: '/' },
    { name: 'Crossword', path: '/game' },
    { name: '2048', path: '/2048' },
    { name: 'Battleship', path: '/games/battleship' },
    { name: 'Liar’s Dice', path: '/games/liarsdice' },
    { name: 'High Scores', path: '/high-score' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' }
  ];
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
  <link rel="stylesheet" href="/css/shared.css" />
</svelte:head>

<a class="arcade-skip-link" href="#main-content">
  Skip to content
</a>

<header class="arcade-header">
  <nav class="arcade-nav" aria-label="Main navigation">
    <div class="arcade-brand">
      Hang Liu's Arcade
    </div>

    <ul class="arcade-nav-links">
      {#each links as link (link.path)}
        <li>
          <a
            href={link.path}
            aria-current={(page.url.pathname === link.path || (link.path !== '/' && page.url.pathname.startsWith(link.path + '/'))) ? 'page' : undefined}
            class:active={(page.url.pathname === link.path || (link.path !== '/' && page.url.pathname.startsWith(link.path + '/')))}
          >
            {link.name}
          </a>
        </li>
      {/each}
    </ul>

    <div class="arcade-account">
      {#if data.user}
        <span>Signed in as {data.user.email}</span>

        <button type="button" onclick={async () => {
          const response = await fetch('/api/auth/logout', {
            method: 'POST'
          });

          if (response.ok) {
            window.location.href = '/login';
          } else {
            alert('Unable to log out.');
          }
        }}>
          Log Out
        </button>
      {:else}
        <a href="/login">Login</a>
        <a href="/register">Register</a>
      {/if}
    </div>
  </nav>
</header>

<div class="layout-content">
  {@render children()}
</div>

<style>
  :global(body) {
    margin: 0;
    font-family: Arial, sans-serif;
    background: #f8fafc;
    color: #172033;
  }

  .arcade-header {
    display: block;
    width: 100%;
    background: #172033;
    color: white;
  }

  .arcade-nav {
    max-width: 1100px;
    margin: 0 auto;
    padding: 16px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    box-sizing: border-box;
  }

  .arcade-brand {
    display: block;
    color: #ffffff;
    font-size: 1.3rem;
    font-weight: bold;
    line-height: 1.5;
    white-space: nowrap;
  }

  .arcade-nav-links {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .arcade-nav-links li {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .arcade-nav-links a {
    display: block;
    color: white;
    text-decoration: none;
    padding: 10px 12px;
    border-radius: 6px;
    font-weight: 600;
  }

  .arcade-nav-links a:hover,
  .arcade-nav-links a.active {
    background: #365c9a;
    color: white;
  }

  .arcade-nav-links a:focus-visible {
    outline: 3px solid #ffcc66;
    outline-offset: 3px;
  }

  .arcade-skip-link {
    position: absolute;
    top: -100px;
    left: 12px;
    padding: 10px 14px;
    border-radius: 6px;
    background: white;
    color: black;
    z-index: 100;
  }

  .arcade-skip-link:focus {
    top: 12px;
  }

  .arcade-account {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    padding: 8px;
    min-width: 0;
  }

  .arcade-account span {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .arcade-account a {
    color: inherit;
    font-weight: 600;
    text-decoration: underline;
  }

  .arcade-account button {
    padding: 8px 14px;
    border: 1px solid currentColor;
    border-radius: 6px;
    cursor: pointer;
  }

  .arcade-account a:focus-visible,
  .arcade-account button:focus-visible {
    outline: 3px solid #ffcc66;
    outline-offset: 3px;
  }

  .layout-content {
    width: 100%;
    min-width: 0;
  }

  @media (max-width: 800px) {
    .arcade-nav {
      justify-content: center;
    }

    .arcade-nav-links {
      justify-content: center;
    }
  }

  /* Mobile navigation */
  @media (max-width: 700px) {
    :global(body) {
      padding-bottom: 0;
    }

    .arcade-header {
      position: static;
    }

    .arcade-nav {
      position: static;
      inset: auto;
      z-index: auto;
      background: transparent;
      border: 0;
      width: 100%;
      padding: 12px;
      gap: 12px;
    }

    .arcade-brand {
      width: 100%;
      text-align: center;
      white-space: normal;
    }

    .arcade-nav-links {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      width: 100%;
      gap: 6px;
    }

    .arcade-nav-links li {
      min-width: 0;
      flex: none;
    }

    .arcade-nav-links a {
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 10px 6px;
      min-height: 44px;
      font-size: 0.85rem;
      line-height: 1.3;
      border-radius: 6px;
      color: white;
      overflow-wrap: anywhere;
    }

    .arcade-account {
      width: 100%;
      min-width: 0;
      justify-content: center;
      text-align: center;
      gap: 8px;
      padding: 4px 0;
    }

    .arcade-account span {
      width: 100%;
      overflow-wrap: anywhere;
      font-size: 0.85rem;
    }

    .arcade-account button {
      min-height: 44px;
    }

    .layout-content {
      width: 100%;
      min-width: 0;
    }
  }
</style>

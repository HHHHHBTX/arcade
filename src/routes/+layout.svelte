
<script>
  import favicon from '#lib/assets/favicon.svg';
  import { page } from '$app/state';

  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();

  const links = [
    { name: 'Home', path: '/' },
    { name: 'Crossword', path: '/game' },
    { name: '2048', path: '/2048' },
    { name: 'Battleship', path: '/battleship' },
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
            aria-current={page.url.pathname === link.path ? 'page' : undefined}
            class:active={page.url.pathname === link.path}
          >
            {link.name}
          </a>
        </li>
      {/each}
    </ul>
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

  @media (max-width: 800px) {
    .arcade-nav {
      justify-content: center;
    }

    .arcade-nav-links {
      justify-content: center;
    }
  }

  @media (max-width: 600px) {
    .arcade-nav {
      padding: 12px;
      gap: 10px;
    }

    .arcade-nav-links {
      gap: 4px;
    }

    .arcade-nav-links a {
      font-size: 0.9rem;
      padding: 8px;
    }
  }
</style>

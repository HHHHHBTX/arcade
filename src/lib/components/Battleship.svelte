
<script>
  import { isValidShot, isGameComplete } from '@hhhhhbtx/arcade-core';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';

  /** @type {{gameId?: string}} */
  let { gameId } = $props();

  const API = '/api';

  const cells = Array.from({ length: 100 }, (_, i) => ({
    x: i % 10,
    y: Math.floor(i / 10)
  }));

  /** @typedef {{id:string,email:string}} User */
  /** @typedef {{x:number,y:number,hit:boolean}} Shot */
  /** @typedef {{id:string,cells:{x:number,y:number}[]}} Ship */
  /** @typedef {{size:number,shots:Shot[],ships:Ship[],sunkShips:Ship[]}} Board */
  /** @typedef {{id:string,players:User[],status:string,turn:string|null,winner:string|null,updatedAt:string}} Summary */
  /** @typedef {Summary & {boards:Board[],playerIndex:number}} Game */

  let email = $state('');
  let password = $state('');
  let user = $state(/** @type {User|null} */ (null));
  let games = $state(/** @type {Summary[]} */ ([]));
  let game = $state(/** @type {Game|null} */ (null));
  let busy = $state(false);
  let loading = $state(true);
  let error = $state('');
  let message = $state('');
  let polling = false;
  let sessionVersion = 0;

  let index = $derived(
    game?.players.findIndex(p => p.id === user?.id) ?? -1
  );

  let own = $derived(
    index >= 0 ? game?.boards[index] : game?.boards[0]
  );

  let enemy = $derived(
    index >= 0 ? game?.boards[1 - index] : game?.boards[1]
  );

  let fleetDestroyed = $derived(!!own && isGameComplete(own));

  let myTurn = $derived(
    index >= 0 &&
    game?.status === 'active' && !fleetDestroyed &&
    game.turn === user?.id
  );

  /**
   * @param {string} path
   * @param {string} [method]
   * @param {object} [body]
   */
  async function request(path, method = 'GET', body) {
    const headers = new Headers();

    if (body !== undefined) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(API + path, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined
        ? undefined
        : JSON.stringify(body)
    });

    const data = await response.json();

    if (!response.ok) {
      throw Object.assign(
        new Error(
          data.error || `Request failed (${response.status})`
        ),
        { status: response.status }
      );
    }

    return data;
  }

  /** @param {unknown} e */
  function report(e) {
    error = e instanceof Error
      ? e.message
      : 'Request failed';
  }

  /** @param {() => Promise<void>} action */
  async function run(action) {
    if (busy) return;

    busy = true;
    error = '';
    message = '';

    try {
      await action();
    } catch (e) {
      report(e);
    } finally {
      busy = false;
    }
  }

  async function loadGames() {
    const completed = await request('/games/finished');

    if (!user) {
      games = completed.games || [];
      return;
    }

    const data = await request('/games');

    const all = [...(data.games || []), ...(completed.games || [])];

    games = [...new Map(
      all.map(item => [item.id, item])
    ).values()];
  }

  async function loadCurrentPage() {
    if (gameId) {
      game = await request(`/games/${gameId}`);
    } else {
      game = null;
      await loadGames();
    }
  }

  /** @param {string} mode */
  function authenticate(mode) {
    return run(async () => {
      const data = await request(
        `/auth/${mode}`,
        'POST',
        { email, password }
      );

      if (mode === 'signup') {
        message = 'Account created. Please log in.';
        return;
      }

      sessionVersion++;
      user = data.user;
      password = '';

      await loadCurrentPage();
    });
  }

  function logout() {
    return run(async () => {
      await request('/auth/logout', 'POST');

      sessionVersion++;
      user = null;
      game = null;
      games = [];
      password = '';

      await goto('/login', {
        invalidateAll: true
      });
    });
  }

  function createGame() {
    return run(async () => {
      const created = await request('/games', 'POST');

      await goto(
        `/games/battleship/${created.id}`
      );
    });
  }

  /**
   * @param {string} id
   * @param {boolean} join
   */
  function openGame(id, join = false) {
    return run(async () => {
      if (join) {
        await request(
          `/games/${id}/players`,
          'POST'
        );
      }

      await goto(`/games/battleship/${id}`);
    });
  }

  function back() {
    return run(async () => {
      await goto('/games/battleship');
    });
  }

  /**
   * @param {Board|undefined} board
   * @param {number} x
   * @param {number} y
   */
  function shotAt(board, x, y) {
    return board?.shots.find(
      s => s.x === x && s.y === y
    );
  }

  /**
   * @param {Board|undefined} board
   * @param {number} x
   * @param {number} y
   */
  function kind(board, x, y) {
    if (board?.sunkShips?.some(ship =>
      ship.cells.some(cell => cell.x === x && cell.y === y)
    )) {
      return 'sunk';
    }
    const shot = shotAt(board, x, y);

    if (shot) {
      return shot.hit ? 'hit' : 'miss';
    }

    return board?.ships?.some(ship =>
      ship.cells.some(
        cell => cell.x === x && cell.y === y
      )
    ) ? 'ship' : 'water';
  }

  /**
   * @param {number} x
   * @param {number} y
   */
  function fire(x, y) {
    if (
      !game ||
      !myTurn ||
      !enemy || !isValidShot(enemy, x, y)
    ) return;

    const id = game.id;

    return run(async () => {
      const data = await request(
        `/games/${id}/shots`,
        'POST',
        { x, y }
      );

      game = data.game;
      message = data.shot.hit ? 'Hit!' : 'Miss!';
    });
  }

  async function refresh() {
    if (busy || polling || loading) return;
    if (!user && gameId) return;

    polling = true;

    const id = gameId;
    const session = sessionVersion;

    try {
      if (!id) {
        await loadGames();
        return;
      }

      const data = await request(`/games/${id}`);

      if (
        sessionVersion !== session ||
        busy ||
        gameId !== id
      ) return;

      if (id) {
        if (
          !game ||
          Date.parse(data.updatedAt) >=
          Date.parse(game.updatedAt)
        ) {
          game = data;
        }
      } else {
        games = data.games || [];
      }
    } catch (e) {
      if (
        sessionVersion === session &&
        !busy
      ) {
        report(e);
      }
    } finally {
      polling = false;
    }
  }

  onMount(() => {
    run(async () => {
      try {
        try {
          const data = await request('/auth/me');
          user = data.user;
        } catch (e) {
          if (
            e instanceof Error &&
            'status' in e &&
            e.status === 401
          ) {
            user = null;
            await loadCurrentPage();
            return;
          }

          throw e;
        }

        await loadCurrentPage();
      } finally {
        loading = false;
      }
    });

    const timer = setInterval(refresh, 3000);

    return () => {
      clearInterval(timer);
      sessionVersion++;
    };
  });
</script>

<svelte:head>
  <title>Battleship | Hang Liu's Arcade</title>
  <meta
    name="description"
    content="Play multiplayer Battleship online."
  />
</svelte:head>

<main id="main-content" class="bs-page">

  <section class="bs-hero">
    <span>MULTIPLAYER ARCADE</span>

    <h1>Battleship</h1>

    <p>
      Deploy your fleet. Find your opponent.
      Rule the ocean.
    </p>
  </section>

  {#if error}
    <p class="bs-error" role="alert">
      {error}
    </p>
  {/if}

  {#if message}
    <p class="bs-message" role="status">
      {message}
    </p>
  {/if}

  {#if loading}

    <section class="bs-panel">
      <p role="status">
        Loading Battleship...
      </p>
    </section>

  {:else if !user && !game}

    <section class="bs-panel bs-auth">

      <h2>Welcome, Captain!</h2>

      <p>
        Log in or create an account to start playing.
      </p>

      <form
        onsubmit={e => {
          e.preventDefault();
          authenticate('login');
        }}
      >

        <label for="email">Email address</label>

        <input
          id="email"
          type="email"
          bind:value={email}
          placeholder="you@example.com"
          autocomplete="email"
          required
        />

        <label for="password">Password</label>

        <input
          id="password"
          type="password"
          bind:value={password}
          placeholder="Enter your password"
          autocomplete="current-password"
          required
        />

        <div class="bs-actions">

          <button
            disabled={busy}
            type="submit"
          >
            {busy ? 'Please wait...' : 'Log In'}
          </button>

          <button
            type="button"
            class="bs-secondary"
            disabled={busy || !email || !password}
            onclick={() => authenticate('signup')}
          >
            Sign Up
          </button>

        </div>

      </form>

      <p>
        <a href="/login">Login page</a>
        ·
        <a href="/register">Register page</a>
      </p>

    </section>

    {#if !gameId}
      <section class="bs-panel">
        <h2>Completed Games</h2>

        <p>Watch completed Battleship games without logging in.</p>

        {#each games as item (item.id)}
          <div class="bs-item bs-row">
            <div>
              <strong>Game {item.id.slice(-6)}</strong>
              <p>Status: Finished</p>
            </div>

            <button
              disabled={busy}
              onclick={() => openGame(item.id)}
            >
              View Game
            </button>
          </div>
        {:else}
          <p>No completed games yet.</p>
        {/each}
      </section>
    {:else}
      <section class="bs-panel">
        <a href="/games/battleship">Back to Lobby</a>
      </section>
    {/if}

  {:else}

    <section class="bs-panel">

      <div class="bs-row">

        <div>

          <h2>
            {gameId ? 'Battle Station' : 'Game Lobby'}
          </h2>

          <p>{user ? `Signed in as ${user.email}` : "Guest — Spectator Mode"}</p>

        </div>

        {#if user}
          <button
            class="bs-secondary"
            disabled={busy}
            onclick={logout}
          >
            Log Out
          </button>
        {:else}
          <a href="/login">Log In</a>
        {/if}

      </div>

      {#if gameId && !game}

        <p>Unable to load this game.</p>

        <div class="bs-actions">

          <button
            class="bs-secondary"
            disabled={busy}
            onclick={back}
          >
            Back to Lobby
          </button>

          <button
            disabled={busy}
            onclick={() => run(loadCurrentPage)}
          >
            Try Again
          </button>

        </div>

      {:else if !game}

        <div class="bs-actions">

          <button
            disabled={busy}
            onclick={createGame}
          >
            Create Game
          </button>

          <button
            class="bs-secondary"
            disabled={busy}
            onclick={() => run(loadGames)}
          >
            Refresh Games
          </button>

        </div>

        <h3>Available Games</h3>

        {#each games as item (item.id)}

          <div class="bs-item bs-row">

            <div>

              <strong>
                Game {item.id.slice(-6)}
              </strong>

              <p>
                Players: {item.players.length}/2
              </p>

              <span class="bs-status">
                {item.status}
              </span>

            </div>

            {#if item.players.some(p => p.id === user?.id)}

              <button
                disabled={busy}
                onclick={() => openGame(item.id)}
              >
                Open Game
              </button>

            {:else if item.status === 'finished'}

              <button
                disabled={busy}
                onclick={() => openGame(item.id)}
              >
                View Game
              </button>

            {:else if item.status === 'waiting'}

              <button
                disabled={busy}
                onclick={() => openGame(item.id, true)}
              >
                Join Game
              </button>

            {/if}

          </div>

        {:else}

          <p>
            No games found. Create a game to begin.
          </p>

        {/each}

      {:else}

        <div class="bs-actions">

          <button
            class="bs-secondary"
            disabled={busy}
            onclick={back}
          >
            Back to Lobby
          </button>

          <button
            class="bs-secondary"
            disabled={busy}
            onclick={refresh}
          >
            Refresh Game
          </button>

        </div>

        <p>
          Game {game.id.slice(-6)}
          · {game.players.length}/2 players
        </p>

        <div class="bs-turn">

          <h3 role="status">

            {#if game.status === 'finished'}

              {game.winner === user?.id
                ? 'You win!'
                : index >= 0
                  ? 'You lose.'
                  : 'Game finished.'}

            {:else if game.status === 'waiting'}

              Waiting for another player...

            {:else if myTurn}

              Your turn — choose a target.

            {:else}

              Opponent's turn

            {/if}

          </h3>

          {#if game.status === 'finished'}
            <p>
              Winner:
              {game.players.find(p => p.id === game?.winner)?.email ?? 'Unknown'}
            </p>
          {:else}
            <p>
              Opponent:
              {game.players[1 - index]?.email ?? 'Waiting'}
            </p>
          {/if}

        </div>

        <div class="bs-boards">

          {#each [
            {
              name: index >= 0 ? 'Your Fleet' : 'Player 1 Fleet',
              board: own,
              target: false
            },
            {
              name: index >= 0 ? 'Enemy Waters' : 'Player 2 Fleet',
              board: enemy,
              target: index >= 0 && game?.status === 'active'
            }
          ] as side}

            <div class="bs-board-wrap">

              <h3>{side.name}</h3>

              <div
                class="bs-board"
                role="group"
                aria-label={side.name}
              >

                {#each cells as cell}

                  {@const state = kind(
                    side.board,
                    cell.x,
                    cell.y
                  )}

                  {@const label =
                    `${String.fromCharCode(65 + cell.y)}${cell.x + 1}: ${state}`
                  }

                  {#if side.target}

                    <button
                      class={'bs-cell ' + state}
                      aria-label={label}
                      disabled={
                        !myTurn ||
                        busy ||
                        !!shotAt(
                          side.board,
                          cell.x,
                          cell.y
                        )
                      }
                      onclick={() => fire(cell.x, cell.y)}
                    >
                      {state === 'sunk' ? '#' : state === 'hit'
                        ? '×'
                        : state === 'miss'
                          ? '•'
                          : state === 'ship'
                            ? '■'
                            : ''}
                    </button>

                  {:else}

                    <span
                      class={'bs-cell ' + state}
                      aria-label={label}
                      role="img"
                    >
                      {state === 'sunk' ? '#' : state === 'hit'
                        ? '×'
                        : state === 'miss'
                          ? '•'
                          : state === 'ship'
                            ? '■'
                            : ''}
                    </span>

                  {/if}

                {/each}

              </div>

              <p>
                Hits:
                {side.board?.shots.filter(s => s.hit).length ?? 0}

                · Ships sunk:
                {side.board?.sunkShips?.length ?? 0}/5
              </p>

            </div>

          {/each}

        </div>

        <div class="bs-legend">

          <span>
            <i class="legend-ship"></i>
            Ship
          </span>

          <span>
            <i class="legend-hit"></i>
            Hit
          </span>

          <span>
            <i class="legend-miss"></i>
            Miss
          </span>

          <span>
            <i class="legend-sunk"></i> Sunk (#)</span><span><i class="legend-water"></i>
            Water
          </span>

        </div>

      {/if}

    </section>

  {/if}

</main>

<style>
  .bs-page {
    display: block;
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 28px 20px 48px;
    box-sizing: border-box;
    color: #172033;
  }

  .bs-hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    min-height: 0;
    height: auto;
    box-sizing: border-box;
    background: linear-gradient(
      135deg,
      #172033,
      #24568a
    );
    color: white;
    padding: 36px 24px;
    border-radius: 16px;
    text-align: center;
    margin: 0 0 28px;
  }

  .bs-hero h1 {
    color: white;
    font-size: 2.8rem;
    line-height: 1.2;
    margin: 0;
    padding: 0;
  }

  .bs-hero p {
    color: #dbeafe;
    margin: 0;
    padding: 0;
  }

  .bs-hero span {
    color: #93c5fd;
    letter-spacing: 3px;
    font-size: 0.75rem;
    font-weight: bold;
  }

  .bs-panel {
    display: block;
    background: white;
    border: 1px solid #dce3ed;
    border-radius: 14px;
    padding: 28px;
    box-sizing: border-box;
    color: #172033;
    box-shadow: 0 4px 16px #1720330d;
  }

  .bs-auth {
    width: 100%;
    max-width: 440px;
    margin: auto;
  }

  .bs-panel h2 {
    color: #172033;
    font-size: 1.8rem;
    margin: 0 0 12px;
  }

  .bs-panel h3 {
    color: #172033;
  }

  .bs-panel p {
    color: #475569;
    line-height: 1.5;
  }

  .bs-panel form {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 20px;
  }

  .bs-panel label {
    font-weight: bold;
    color: #172033;
  }

  .bs-panel input {
    display: block;
    width: 100%;
    box-sizing: border-box;
    padding: 12px;
    border: 1px solid #b9c5d5;
    border-radius: 8px;
    background: white;
    color: #172033;
    font-size: 1rem;
  }

  .bs-panel a {
    color: #365c9a;
    font-weight: bold;
  }

  .bs-actions,
  .bs-row,
  .bs-legend {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .bs-actions {
    margin: 12px 0;
  }

  .bs-row {
    justify-content: space-between;
  }

  .bs-item {
    border: 1px solid #dce3ed;
    border-radius: 8px;
    padding: 16px;
    margin-top: 12px;
  }

  .bs-page button {
    background: #365c9a;
    color: white;
    border: 1px solid #365c9a;
    border-radius: 8px;
    padding: 12px 18px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
  }

  .bs-page button:hover {
    background: #274778;
  }

  .bs-page button.bs-secondary {
    background: white;
    color: #365c9a;
  }

  .bs-page button.bs-secondary:hover {
    background: #eff6ff;
  }

  .bs-page button:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  .bs-page button:focus-visible,
  .bs-page input:focus-visible,
  .bs-page a:focus-visible {
    outline: 3px solid #eab308;
    outline-offset: 2px;
  }

  .bs-status {
    display: inline-block;
    background: #e2e8f0;
    color: #172033;
    border-radius: 20px;
    padding: 6px 12px;
    font-size: 0.85rem;
    font-weight: bold;
    text-transform: capitalize;
  }

  .bs-turn {
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    border-radius: 10px;
    padding: 16px;
    margin: 20px 0;
  }

  .bs-turn h3 {
    margin: 0 0 8px;
  }

  .bs-turn p {
    margin: 0;
  }

  .bs-boards {
    display: grid;
    grid-template-columns: repeat(
      2,
      minmax(0, 1fr)
    );
    gap: 24px;
  }

  .bs-board-wrap {
    min-width: 0;
  }

  .bs-board-wrap h3 {
    text-align: center;
  }

  .bs-board {
    display: grid;
    grid-template-columns: repeat(
      10,
      minmax(0, 1fr)
    );
    gap: 3px;
  }

  .bs-board .bs-cell {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1;
    width: 100%;
    min-width: 0;
    height: auto;
    padding: 0;
    margin: 0;
    border: 1px solid #93b5d7;
    border-radius: 3px;
    font-size: clamp(0.65rem, 2vw, 1.2rem);
    box-sizing: border-box;
    color: #172033;
  }

  .bs-board .water {
    background: #dbeafe;
  }

  .bs-board .ship {
    background: #64748b;
    color: white;
  }

  .bs-board .hit {
    background: #b91c1c;
    color: white;
  }

  .bs-board .sunk {
    background: #581c87;
    color: #ffffff;
    font-weight: bold;
  }

  .bs-board .miss {
    background: #cbd5e1;
  }

  .bs-board button:disabled {
    opacity: 1;
  }

  .bs-board button:not(:disabled):hover {
    outline: 2px solid #365c9a;
    outline-offset: -2px;
    background: #93c5fd;
  }

  .bs-error {
    background: #fee2e2;
    color: #991b1b;
    padding: 14px;
    border-radius: 8px;
    margin-bottom: 20px;
  }

  .bs-message {
    background: #dcfce7;
    color: #166534;
    padding: 14px;
    border-radius: 8px;
    margin-bottom: 20px;
  }

  .bs-legend {
    margin-top: 16px;
    justify-content: center;
  }

  .bs-legend span {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.9rem;
  }

  .bs-legend i {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 1px solid #93b5d7;
    border-radius: 3px;
  }

  .legend-ship {
    background: #64748b;
  }

  .legend-hit {
    background: #b91c1c;
  }

  .legend-miss {
    background: #cbd5e1;
  }

  .legend-sunk {
    background: #581c87;
  }

  .legend-water {
    background: #dbeafe;
  }

  @media (max-width: 700px) {
    .bs-boards {
      grid-template-columns: 1fr;
    }

    .bs-page {
      padding: 16px 12px 32px;
    }

    .bs-panel {
      padding: 16px;
    }

    .bs-hero {
      padding: 28px 16px;
    }

    .bs-hero h1 {
      font-size: 2.2rem;
    }
  }
</style>

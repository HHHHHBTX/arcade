<script>
  import { onMount } from 'svelte';

  let scores = $state([]);
  let error = $state('');
  let loading = $state(true);

  onMount(async () => {
    try {
      const response = await fetch('/api/dice/scores');

      if (!response.ok) {
        throw new Error('Scores unavailable');
      }

      const results = await response.json();
      scores = [...results].sort((a, b) => b.wins - a.wins);
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  });
</script>

<svelte:head>
  <title>High Scores | Arcade</title>
</svelte:head>

<main class="leaderboard">
  <header>
    <p class="eyebrow">ARCADE / LIAR'S DICE</p>
    <h1>High Scores</h1>
    <p class="subtitle">
      Celebrate our top players and see who rules the table.
    </p>
  </header>

  <section class="score-card" aria-label="Liar's Dice leaderboard">
    <h2>Top Players</h2>

    {#if loading}
      <p role="status">Loading leaderboard...</p>
    {:else if error}
      <p role="alert">{error}</p>
    {:else if scores.length === 0}
      <p>No completed games yet. Be the first to win!</p>
    {:else}
      <table>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Player</th>
            <th scope="col">Wins</th>
          </tr>
        </thead>
        <tbody>
          {#each scores as score, i}
            <tr>
              <td class="rank">
                #{scores.findIndex(s => s.wins === score.wins) + 1}
              </td>
              <td class="player">{score._id}</td>
              <td class="wins">{score.wins}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>

  <a class="play-button" href="/games/liarsdice">
    Play Liar's Dice
  </a>
</main>

<style>
  .leaderboard {
    max-width: 900px;
    margin: 0 auto;
    padding: 40px 20px 60px;
    color: #172033;
  }

  .eyebrow {
    color: #234b80;
    font-size: 0.85rem;
    font-weight: 700;
    letter-spacing: 0.12em;
  }

  h1 {
    font-size: clamp(2rem, 6vw, 3.5rem);
    margin: 12px 0;
    line-height: 1.15;
  }

  .subtitle {
    color: #475569;
    line-height: 1.6;
    margin-bottom: 28px;
  }

  .score-card {
    background: white;
    border: 1px solid #d8dee6;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 4px 16px rgb(0 0 0 / 5%);
  }

  h2 {
    font-size: 1.4rem;
    margin: 0 0 20px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }

  th, td {
    padding: 16px 12px;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
  }

  th {
    background: #f1f5f9;
    color: #334155;
    font-size: 0.85rem;
  }

  th:first-child {
    width: 18%;
  }

  th:last-child {
    width: 18%;
    text-align: right;
  }

  .rank {
    font-weight: 700;
    color: #234b80;
  }

  .player {
    overflow-wrap: anywhere;
  }

  .wins {
    text-align: right;
    font-weight: 700;
  }

  tbody tr:last-child td {
    border-bottom: none;
  }

  .play-button {
    display: inline-block;
    margin-top: 24px;
    padding: 14px 22px;
    background: #234b80;
    color: white;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 700;
  }

  .play-button:hover {
    background: #19395f;
  }

  .play-button:focus-visible {
    outline: 3px solid #234b80;
    outline-offset: 4px;
  }

  @media (max-width: 480px) {
    .leaderboard {
      padding: 24px 12px;
    }

    .score-card {
      padding: 12px;
    }

    th, td {
      padding: 12px 6px;
      font-size: 0.85rem;
    }
  }
</style>

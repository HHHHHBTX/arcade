
<script>
    let code = $state('');
</script>

<svelte:head>
    <title>Liar’s Dice Lobby | Arcade</title>
</svelte:head>

<main id="main-content">
    <p class="tag">LIVE GAME NIGHT</p>

    <h1>Liar’s Dice</h1>

    <p>Three to eight players. One winner. How well can you bluff?</p>

    <div class="cards">
        <section>
            <h2>Host a game</h2>

            <p>Create a private room and share the invitation with friends.</p>

            <a class="button" href="/games/liarsdice/new">
                Create room
            </a>
        </section>

        <section>
            <h2>Join friends</h2>

            <form
                action="/games/liarsdice"
                onsubmit={(e) => {
                    e.preventDefault();
                    location.href =
                        '/games/liarsdice/' +
                        encodeURIComponent(code.trim());
                }}
            >
                <label>
                    Room code
                    <input
                        required
                        pattern={'[a-fA-F0-9]{12}'}
                        bind:value={code}
                    />
                </label>

                <button type="submit">Join room</button>
            </form>
        </section>
    </div>

    <p>
        Sign in before playing. Ones are wild;
        the last player with dice wins.
    </p>
</main>

<style>
    main {
        max-width: 960px;
        margin: auto;
        padding: 24px;
        overflow-wrap: anywhere;
    }

    .tag {
        font-weight: bold;
        letter-spacing: .12em;
        color: #244b83;
    }

    h1 {
        font-size: clamp(2rem, 6vw, 4rem);
        margin: 0;
    }

    .cards {
        display: grid;
        grid-template-columns:
            repeat(auto-fit, minmax(min(100%, 260px), 1fr));
        gap: 16px;
        margin: 24px 0;
    }

    section {
        background: white;
        border: 1px solid #cbd5e1;
        border-radius: 16px;
        padding: 24px;
    }

    label {
        display: grid;
        gap: 8px;
    }

    input {
        max-width: 100%;
        box-sizing: border-box;
        padding: 10px;
        font: inherit;
    }

    button,
    .button {
        display: inline-block;
        background: #244b83;
        color: white;
        border: 0;
        border-radius: 8px;
        padding: 12px 18px;
        font: inherit;
        font-weight: bold;
        margin-top: 12px;
        text-decoration: none;
    }

    a:focus-visible,
    button:focus-visible,
    input:focus-visible {
        outline: 3px solid #1672bd;
        outline-offset: 3px;
    }
</style>

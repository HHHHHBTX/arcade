<script>
  import { page } from '$app/state';
  import Battleship from '#lib/components/Battleship.svelte';
</script>

{#key page.params.game_id}
  <Battleship gameId={page.params.game_id} />
{/key}
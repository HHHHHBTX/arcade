import {error,redirect} from '@sveltejs/kit';
export async function load({params,fetch,cookies}) {
 if(!cookies.get('arcade_session')) redirect(303,'/login');
 if(params.game_id!=='new'){
 const res=await fetch('/api/dice/rooms/'+encodeURIComponent(params.game_id));
 if(!res.ok) error(res.status,'Room unavailable or sign in required');
 }
 return {room:params.game_id,wsUrl:process.env.PUBLIC_WS_URL||'ws://localhost:3000/ws/dice'};
}

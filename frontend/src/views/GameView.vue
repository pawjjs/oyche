<script setup>
import Chat from '../components/Chat.vue'
import Board from '../components/Board.vue'
import GameControls from '../components/GameControls.vue'
import MoveHistory from '../components/MoveHistory.vue'
import BottomBar from '../components/BottomBar.vue'

import {ref} from 'vue';
import {useRoute} from 'vue-router';
import {token} from '../authToken.js';
import {onMounted, onUnmounted} from 'vue';

const route = useRoute();
const game = ref(null);

const wsUri = `ws://localhost:3000?gameId=${route.params.id}`;
let websocket = null;

//funkcja pobierajaca dane konkretnych gier
async function getGameData() {
  //wyslanie zapytania do serwera o dane gry z tokenem
  const response = await fetch(`/api/game/${route.params.id}`, {
    method: "GET",
    headers: {
      contentType: "application/json",
      Authorization: `Bearer ${token.value}`
    }
  });

  //odpowiedz
  const data = await response.json();

  console.log(data);

  //jesli wszystko dobrze to zapisanie danych gry do zmiennej game
  if (response.ok) {
    game.value = data;
    //jak nie to error
  } else {
    console.error(data.error);
  }
}

async function startGame(){
  const response = await fetch(`/api/game/${route.params.id}/start`, {
    method: "GET",
    headers: {
      contentType: "application/json",
      Authorization: `Bearer ${token.value}`
    }
  })

  //odebranie danych
  const data = await response.json();

  if(response.ok){
    console.log(data);
    await getGameData();
  } else {
    console.error(data.error);
  }
}

//wykonanie funkcji po zamontowaniu komponentu (wejsciu do widoku gry)
onMounted(() => {
  websocket = new WebSocket(wsUri);

  websocket.addEventListener("open", () => {
    console.log("Połączono do websocketa z Vue");
  });

  // Odbieranie wiadomości od serwera
  websocket.addEventListener("message", (event) => {
    // Jeżeli wiadomość to REFRESH_PLAYERS to pobierz dane gry
    if(event.data == "REFRESH_PLAYERS"){
      getGameData();
    }
  });

  getGameData();
})

onUnmounted(() => {
  if (websocket && websocket.readyState === WebSocket.OPEN) {
    websocket.close();
  }
});
</script>


<template>
  <div class="game-layout" v-if="game">

    <aside class="chat-section">
      <Chat />
    </aside>

    <button @click="startGame">
      Rozpocznij grę
    </button>

    <main class="board-section">
      <Board />
    </main>

    <aside class="side-section">
      <GameControls />
      <MoveHistory />
    </aside>

    <footer class="bottom-section">
      <!-- przekazanie props gry do kopmonentu -->
      <!-- do poprawy te wyswietlanie -->

      <!--      <div v-for="player in game.players" :key="player.username">-->
      <!--        {{ player.username }} - {{ player.color }}-->
      <!--      </div>-->
      <BottomBar :game="game"/>
    </footer>

  </div>



</template>

<style scoped>
.game-layout {
  width: 100vw;
  height: 100vh;

  display: grid;

  grid-template-columns: 220px 1fr 220px;
  grid-template-rows: 1fr 100px;

  gap: 10px;
  padding: 10px;

  box-sizing: border-box;
}

.chat-section,
.board-section,
.side-section,
.bottom-section {
  border: 2px solid #222;
  border-radius: 10px;
  overflow: hidden;
}

.chat-section {
  grid-column: 1;
  grid-row: 1;
}

.board-section {
  grid-column: 2;
  grid-row: 1;

  display: flex;
  align-items: center;
  justify-content: center;
}

.side-section {
  grid-column: 3;
  grid-row: 1;

  display: flex;
  flex-direction: column;
}

.bottom-section {
  grid-column: 1 / 4;
  grid-row: 2;
}
</style>
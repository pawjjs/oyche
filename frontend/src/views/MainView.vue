<script setup>
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';

//pobranie wspoldzielonego tokena i zalogowanego usera
import {token, user} from '../authToken.js';

const router = useRouter();
const games = ref([]);

//funkcja wylogowywania
function logout(){
  //"usuniecie" tokena z pamieci wspoldzielonej
  token.value = null;
  //"usuniecie" danych zalogowanego usera z pamieci wspoldzielonej
  user.value = null;
  //wypisanie wartosci (jak dobrze to pownno byc null)
  // console.log(token.value);
  //przekierowanie na strone logowania
  router.push("/login");
}

async function createGame(){
  //wyslanie zpytania do serwera z tokenem o stworzenie gry
  const response = await fetch("/api/newGame", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token.value}`
    }
  })

  //odebranie danych
  const data = await response.json();

  //jesli wszystko dobrze to przekierowanie do widoku gry z konkretnym kodem
  if(response.ok){
    console.log(data);
    router.push(`/game/${data.id}`);
  }
}

async function joinGame(gameId){
  //Sprawdzamy czy gracz dolacza przez przycisk - jesli nie wartosc gameId jest undefiend
  const Id = gameId ?? prompt("Podaj kod gry:");
  //nie ma kodu gry to nic sie nie dzieje
  if(!Id) return;

  //wyslanie zapytania do serwera z kodem gry i tokenem
  const response = await fetch(`/api/game/${Id}/join`, {
    method: "GET",
    headers: {
      contentType: "application/json",
      Authorization: `Bearer ${token.value}`
    }
  })

  //odebranie odpowiedzi
  const data = await response.json();

  //jesli wszystko dobrze to przekierowanie do widoku gry z konkretnym kodem
  if(response.ok){
    console.log(data);
    router.push(`/game/${data.gameId}`);
  }
  // else{
  //     alert(data.error.message);
  // }
}

async function loadGames() {
  console.log('loadGames start');
  console.log('token:', token.value);

  if (!token.value) {
    console.log('Brak tokena!');
    return;
  }

  try {
    const response = await fetch('/api/games', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token.value}`
      }
    });

    console.log('games status:', response.status);

    const data = await response.json();

    console.log('games data:', data);

    if (response.status === 401) {
      logout();
      return;
    }

    if (response.ok) {
      games.value = data.games;
    }

  } catch (error) {
    console.error('Błąd pobierania gier:', error);
  }
}
onMounted(loadGames);

</script>


<template>
  <div class="main-container">
    <div class="home-container">

      <h1>Chińczyk</h1>

      <!-- menu dla zalogowanego uzytkownika -->
      <div v-if="token" class="menu-buttons">
        <button @click="createGame()">Stwórz nową grę</button>
        <button @click="joinGame()">Dołącz do gry wpisując ID</button>
        <button @click="logout()">Wyloguj</button>
      </div>

      <!-- menu dla niezalogowanego uzytkownika -->
      <div v-else class="menu-buttons">
        <router-link to="/login">Zaloguj</router-link>
        <router-link to="/register">Zarejestruj</router-link>
      </div>

    </div>

    <!-- lista dostepnych gier -->
    <div v-if="token" class="games-container">
      <h2>Dostępne gry</h2>

      <ul>
        <li v-for="game in games" :key="game.id">
          <span>
            Gra #{{ game.id }} ({{ game.player_count }}/4)
          </span>

          <button
            v-if="game.status === 'waiting' && game.player_count < 4"
            @click="joinGame(game.id)"
          >
            Dołącz
          </button>

          <span v-else-if="game.status === 'waiting'">
            Pełna
          </span>

          <span v-else>
            Gra trwa
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>

.main-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 40px;
  min-height: 100vh;
}

.home-container {
  width: 350px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  border: 2px solid #222;
  border-radius: 10px;
  background-color: #f5f5f5;
}

h1 {
  margin: 0 0 10px;
  color: #222;
  text-align: center;
}

.menu-buttons {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

button {
  width: 100%;
  padding: 12px;
  background-color: #333;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 15px;
}

button:hover {
  background-color: #555;
}

a {
  padding: 12px;
  background-color: #333;
  color: white;
  border-radius: 6px;
  text-align: center;
  text-decoration: none;
  font-size: 15px;
}

a:hover {
  background-color: #555;
}

.games-container {
  width: 410px;
  height: 450px;
  padding: 20px;
  border: 2px solid #222;
  border-radius: 10px;
  background-color: #f5f5f5;
  overflow-y: auto;
}

h2 {
  margin-top: 0;
  color: #222;
  text-align: center;
}

ul {
  padding: 0;
  margin: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px;
  margin-bottom: 10px;
  border: 1px solid #aaa;
  border-radius: 6px;
  background-color: white;
}

li button {
  width: auto;
  padding: 8px 12px;
}
</style>
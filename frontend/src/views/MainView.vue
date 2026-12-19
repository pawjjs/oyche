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
  <!-- jesli token istenieje to wyswietla przycisk do wylogowania -->
  <button v-if="token" @click="logout()">Wyloguj</button>
  <!-- jak nie ma tokena to wyswietla linki do logowania i rejestracji -->
  <div v-else>
    <router-link to="/login">Zaloguj</router-link>
    <router-link to="/register">Zarejestruj</router-link>
  </div>

  <br/>

  <!-- przyciski do tworzenia i dolaczania do gry (jesli jest token = zalogowany) -->
  <div v-if="token">
    <button @click="createGame()">Stwórz nową grę</button>
    <button @click="joinGame()">Dołącz do gry wpisując id</button>

    <ul>
      <li v-for="game in games" :key="game.id">
        Gra #{{ game.id }} ({{ game.player_count }}/4)
        <button v-if="game.status === 'waiting' && game.player_count < 4" @click="joinGame(game.id)" >
          Dołącz do gry
        </button>
        <span v-else-if="game.status === 'waiting'">Pełna</span>
        <span v-else>Gra trwa</span>
      </li>
    </ul>
  </div>

</template>
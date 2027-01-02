<script setup>
//pobranie danych zalogowanego usera z pamieci wspoldzielonej
import {user} from '../authToken.js';
import {ref} from 'vue';

//zdefiinowanie props gry
defineProps({
  game: {
    type: Object,
    default: null
  }
})

//wysłanie wyniku rzutu
const emit = defineEmits(['rolled']);
//aktualna wartość kostkii
const dice = ref(null);

//pobranie wyniku z backendu 
async function roll(){
  const response = await fetch('/api/roll', {
    method: "POST",
    headers: {
      contentType: "application/json"
    }
  })
  const data = await response.json();
  console.log(data.roll);
  dice.value = data.roll;
  emit('rolled', data);
}


//ikonki kostki
const diceIcons = {
  1: '⚀',
  2: '⚁',
  3: '⚂',
  4: '⚃', 
  5: '⚄', 
  6: '⚅'
};

</script>

<template>
  <div class="bottom-bar">

    <!--gracz-->
    <div class="player">
      <div class="avatar">
        👩🏻
      </div>

      <!-- wyswietlanie nazwy zalogowanego usera z props (nas) -->
      <span>{{user.username}}</span>
    </div>

    <!-- kostka z timerem -->
    <div class="dice-section">
      <div class="dice" @click="roll" style="cursor: pointer;">
        {{ diceIcons[dice] ?? '🎲' }}
      </div>

      <div class="timer">
        00:30
      </div>
    </div>

    <!-- uzytkownicy -->
    <div class="players">

      <!-- petla wyswietlajaca graczy -->
      <div v-for="player in game?.players">
        {{ player.username }}
      </div>
      
      <!-- <div class="player-name active">
        Ania
      </div>

      <div class="player-name inactive">
        Paweł
      </div>

      <div class="player-name inactive">
        Kasia
      </div>

      <div class="player-name inactive">
        Tomek
      </div> -->

    </div>

  </div>
</template>

<style scoped>
.bottom-bar {
  height: 100%;

  display: grid;
  grid-template-columns: 120px 150px 1fr;
}

/* awatar */

.player {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  border-right: 1px solid #222;

  gap: 4px;
}

.avatar {
  font-size: 35px;
}

/* kostka */

.dice-section {
  display: flex;
  flex-direction: column;

  align-items: center;
  justify-content: center;

  border-right: 1px solid #222;
}

.dice {
  font-size: 42px;
  line-height: 1;
}

.timer {
  margin-top: 5px;

  font-size: 18px;
}

/* gracze */

.players {
  display: flex;
  flex-direction: column;

  justify-content: center;

  padding: 10px 20px;

  gap: 5px;
}

.player-name {
  font-size: 16px;
}

/* tura */

.active {
  color: green;
  font-weight: bold;
}

.inactive {
  color: red;
}
</style>
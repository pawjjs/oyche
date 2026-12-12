<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

//pobranie wspoldzielonego tokena i zalogowanego usera
import {token, user} from '../authToken.js';

const router = useRouter();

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
            contentType: "application/json",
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

async function joinGame(){
    //prompt z podaniem kodu gry
    const gameId = prompt("Podaj kod gry:");
    //nie ma kodu gry to nic sie nie dzieje
    if(!gameId) return;

    //wyslanie zapytania do serwera z kodem gry i tokenem
    const response = await fetch(`/api/game/${gameId}/join`, {
        method: "POST",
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
        router.push(`/game/${data.id}`);
    }
    // else{
    //     alert(data.error.message);
    // }
}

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
        <button @click="joinGame()">Dołącz do gry</button>
    </div>
    
</template>
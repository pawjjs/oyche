<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
//pobranie wspoldzielonego tokena i zalogowanego usera
import {token, user} from '../authToken.js';

const router = useRouter()

const username = ref('')
const password = ref('')

const error = ref('')

async function login() {
    // Wyslanie danych do Expressa
    const response = await fetch('/api/auth/login', {
        method: 'POST',
        // Okreslenie typu wysylanych danych
        headers: {
            'Content-Type': 'application/json'
        },
        // Przekazanie nazwy uzytkownika i hasla w formacie JSON
        body: JSON.stringify({
            username: username.value,
            password: password.value
        })
    })

    // Pobranie odpowiedzi z Expressa w formacie JSON
    const data = await response.json()

    console.log("data", data);
    // Jesli logowanie sie powiodlo, przekierowanie na strone glowna
    if (response.ok) {
        //zapisanie warosci utworzonego tokenu z serwisu do pamieci (zmiennej wspoldzielonej)   
        token.value = data.accessToken;
        //zapisanie danych zalogowanego usera do zmiennej wspoldzielonej
        user.value = data.user;
        router.push('/');
    } else {
        // Jesli wystapil blad, zapisanie komunikatu do zmiennej error
        error.value = data.error.message
    }
}
</script>

<template>
    <div class="auth-container">
        <h1>Logowanie</h1>

        <!-- Uruchomienie funkcji login() po wyslaniu formularza -->
        <form @submit.prevent="login">
            <input v-model="username" placeholder="Nazwa użytkownika">
            <input v-model="password" type="password" placeholder="Hasło">

            <button type="submit">Zaloguj się</button>
        </form>

        <!-- Wyswietlenie komunikatu, jesli zmienna error nie jest pusta -->
        <p v-if="error">{{ error }}</p>

        <!-- Link przekierowujacy do formularza rejestracji -->
        <router-link to="/register">Nie masz konta? Zarejestruj się</router-link>
    </div>
</template>

<style scoped>
.auth-container {
    height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

h1 {
  text-align: center;
  margin-bottom: 25px;
  color: #222;
}

form {
  width: 300px;
  margin: 0 auto;
  padding: 25px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  border: 2px solid #222;
  border-radius: 10px;
  background-color: #f5f5f5;
}

input {
  padding: 12px;
  border: 1px solid #aaa;
  border-radius: 6px;
  font-size: 15px;
  width: 100%;
  box-sizing: border-box;
}

button {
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

p {
  color: red;
  text-align: center;
}

a {
  display: block;
  margin-top: 15px;
  text-align: center;
  color: #333;
}
</style>
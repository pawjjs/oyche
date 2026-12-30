<script setup>
import {ref} from 'vue';

// Props do przekazania wiadomości z GameView, będą one wyświetlane w tym komponencie
defineProps({
  messages: {
    type: Array
  }
});

// Zmienna na to co wpiszemy w polu tekstowym
const message = ref("");

// Emit do przekazania wiadomości do GameView
const emit = defineEmits(["sendMessage"]);

// Obsługa wysyłania wiadomości z pola tekstowego
function handleSendMessage() {
  // Przekazanie wiadomości emitem do GameView
  emit("sendMessage", message.value);
  // Wyczyszczenie pola tekstowego po wysłaniu wiadomości
  message.value = "";
}

</script>

<template>
  <div class="chat">

    <h2>CHAT</h2>

    <!-- Wyświetlanie wszystkich wiadomości z czatu które zostały przekazane z GameView -->
    <div class="messages">
      <div v-for="msg in messages" class="message">
        <!-- Nazwa użytkownika -->
        <strong>{{ msg.payload.username }}:</strong>
        <!-- Treść wiadomości -->
        {{ msg.payload.message }}
      </div>
    </div>

    <div class="chat-input">
      <!-- Pole do wpisania wiadomości, wartość pola jest powiązana z zmienną message -->
      <input type="text" placeholder="Napisz wiadomość..." v-model="message"/>
      <!-- Przycisk do wysłania wiadomości -->
      <button @click="handleSendMessage">➤</button>
    </div>

  </div>
</template>

<style scoped>
.chat {
  height: 100%;

  display: flex;
  flex-direction: column;

  box-sizing: border-box;
}

h2 {
  margin: 0;
  padding: 15px;

  border-bottom: 2px solid #222;

  text-align: center;
}

.messages {
  flex: 1;

  padding: 15px;

  display: flex;
  flex-direction: column;
  gap: 10px;

  overflow-y: auto;
}

.message {
  padding: 8px;

  border-radius: 8px;
  background: #f2f2f2;
}

.chat-input {
  display: flex;

  padding: 10px;
  gap: 5px;

  border-top: 2px solid #222;
}

.chat-input input {
  min-width: 0;
  flex: 1;

  padding: 8px;
}

.chat-input button {
  width: 35px;
}
</style>
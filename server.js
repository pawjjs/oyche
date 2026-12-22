import express from "express";
import http from 'http';
import auth from "./routes/auth.js";
import game from "./routes/game.js";
import { initWss } from "./services/ws.js";

// function logState() {
//   console.log("==============================");
//   console.log("Użytkownicy:");
//   users.forEach(u => u.wypisanie());

//   console.log("Gry:");
//   games.forEach(g => g.wypisanie());

//   console.log("Zalogowany:");
//   if (currentlyLogged) {
//     currentlyLogged.wypisanie()
//   }
//   else {
//     console.log("-----");
//   }

//   console.log("Czy zalogowany?: " + loggedIn);
//   console.log("==============================");
// }

const app = express();
const server = http.createServer(app)
const PORT = 3000;

// WSS
initWss(server);

// app.get("/", (req, res) => {
//   res.send("Lets play some chinese guy!");
// });

// Obsługa JSONa
app.use(express.json())
// Router dla auth
app.use('/api/auth', auth);
// Router dla game
app.use('/api', game);

server.listen(PORT, () => { 
  console.log(`Server running at http://localhost:${PORT}`);
});

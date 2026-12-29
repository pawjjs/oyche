import {Router} from "express";
import {newGame, joinGame, startGame, getGame, showGames, leaveGame, rollDice} from "../controllers/gameController.js";
import requireAuth from "../middlewares/authMiddleware.js";

const router = Router();

// GET /newGame
// router.use("/newGame", requireAuth);
router.get("/newGame", requireAuth, newGame);

// GET /game/KOD/join
// router.get("/game/:id/join", requireAuth, joinGame);
router.get("/game/:id/join", requireAuth, joinGame);

// GET /game/KOD/start
router.get("/game/:id/start", requireAuth, startGame);

router.get("/game/:id", requireAuth, getGame);
// wyswietlanie gier
router.get("/games", requireAuth, showGames);
//wyswietlanie oczek
router.post("/roll",rollDice);


//wyjscie z gry
router.post("/game/:id/leave", requireAuth, leaveGame);

//dodanie middleware requireAuth na wszelki

export default router;
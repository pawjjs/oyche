import express from "express";
import http from 'http';
import path from 'path';
import { randomBytes, randomUUID } from "node:crypto";

import authRouter from './routes/auth.js'
import gameRoutes from './routes/gameRoutes.js'

import { WebSocketServer } from "ws";
const app = express();
const server = http.createServer(app)
const PORT = 3000;

app.use(express.json())

app.use('/api/auth', authRouter)

function generatorKodow(){

  return randomBytes(3).toString('hex');
}
const wygenerowanyKod = generatorKodow();
app.use('/createGame', gameRoutes);
app.use('/joinGame', gameRoutes);
app.use('/register', authRouter);
const wss = new WebSocketServer({ server });
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});



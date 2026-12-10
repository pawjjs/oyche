import User from "../models/user.js";
import argon2 from 'argon2';
import jwt from "jsonwebtoken";

const JWT_SECRET = "tajny_klucz_JWT";

export let currentlyLogged = null;
let users = [];
// licznik id dla użytkowników
let idForUser = 1;

const DUMMY_HASH = await argon2.hash('silne-haslo-123');

// Było
// app.get("/register", async (req, res) => {
//   const {id, username, email, password_hash } = req.query;
//   let newUser = new User(id, username, email, password_hash);
//   users.push(newUser); 
//   res.send(`Witaj ${newUser.username}! Znam twoje hasło ${newUser.password_hash}`);

//   logState();
// });

// Jest
export async function register(username, email, password) {
    // Sprawdzam czy użytkownik o takim id (które dopiero nadam) lub email już istnieje
    const isExisting = users.find(u => u.id === idForUser || u.email === email);
    if (isExisting) {
        return null;
    }

    // hashowanie hasła przy użyciu argon2
    const passwordHash = await argon2.hash(password);

    // Przyjmuje dane z kontrolera i tworzę nowego użytkownika
    const newUser = new User(idForUser, username, email, passwordHash);

    // console.log(newUser);

    // Zwiększam licznik id dla następnego użytkownika
    idForUser++;
    // Dodaję go do tablicy
    users.push(newUser);

    return newUser;
}

// Było
// app.get("/login", async (req, res) =>{
//   const {username, password} = req.query;
//   if(loggedIn == true){
//     res.send(`Już jesteś zalogowany ${username}`)
//   }else{
//     let userFound = users.find(x => x.username === username);
//     if(!userFound){
//       res.send(`Nie znaleziono użytkownika o nazwie ${username}`);
//     }else{
//       if(userFound.password_hash == password){
//         loggedIn = true;
//         currentlyLogged = userFound;
//         res.send(`Witaj ${username}! Zacznijmy rozgrywkę!`);
//       }else{
//         res.send(`Niepoprawne hasło!`);
//       }
//     }
//   }
//   logState();
// });

// Jest
export async function login(username, password) {
    if(currentlyLogged!==null){
        return null;
    }else{
        const userFound = users.find(u => u.username === username);

        const valid = await argon2.verify(userFound?.password_hash ?? DUMMY_HASH, password);

        if(!userFound || !valid) {
            return null;
        }

        const accessToken = jwt.sign(
        { id: userFound.id, username: userFound.username }, 
        JWT_SECRET, 
        {
            expiresIn: '15m',
            algorithm: 'HS256'
        }
        );
        
        currentlyLogged = userFound;
        return { userFound, accessToken };
    }
}

// Było
// app.get("/logout", async (req, res) =>{
//   currentlyLogged = null;
//   loggedIn = false;
//   res.send(`Wylogowano!`);

//   logState();
// });

// Jest
export function logout() {
    currentlyLogged = null;
    return true;
}
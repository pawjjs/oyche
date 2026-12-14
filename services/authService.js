import User from "../models/user.js";
import express from 'express';
import bcrypt from 'bcrypt';
import db from '../db.js';

export let currentlyLogged = null;
let users = [];
// licznik id dla użytkowników
let idForUser = 1;

// Było
// app.get("/register", async (req, res) => {
//   const {id, username, email, password_hash } = req.query;
//   let newUser = new User(id, username, email, password_hash);
//   users.push(newUser); 
//   res.send(`Witaj ${newUser.username}! Znam twoje hasło ${newUser.password_hash}`);

//   logState();
// });

// Funkcja pobierajaca jeden rekord z bazy danych
function get(sql, params = []) {
    //utworzenie promise
    return new Promise((resolve, reject) => {
        //pobranie jednego rekordu z bazy (get)
        db.get(sql, params, (err, row) => {
            if (err){
                //jesli blad to promise odrzucony z wiadomoscia error
                reject(err);  
            }else{
                //jesli dobrze to zwracany jest rekord z bazy "row"
                resolve(row);
            } 
        });
    });
}

// Funkcja wykonujaca zapytanie zapisujace dane w bazie
function run(sql, params = []) {
    return new Promise((resolve, reject) => {
        //run sluzy do zapytan zmieniajacych dane w bazie
        db.run(sql, params, (err) => {
            if (err){
                reject(err);
            }else{
                resolve(this);
            } 
        });
    });
}


// Jest
export async function register(username, email, password_hash) {
    // // Sprawdzam czy użytkownik o takim id (które dopiero nadam) lub email już istnieje
    // const isExisting = users.find(u => u.id === idForUser || u.email === email);
    // if (isExisting) {
    //     return null;
    // }

    // // Przyjmuje dane z kontrolera i tworzę nowego użytkownika
    // const newUser = new User(idForUser, username, email, password_hash);

    // // console.log(newUser);

    // // Zwiększam licznik id dla następnego użytkownika
    // idForUser++;
    // // Dodaję go do tablicy
    // users.push(newUser);

    // return newUser;

    //sprawdzenie czy pola nie sa puste
    if (!username || !email || !password) {
        return res.status(400).json({
            message: 'Wszystkie pola sa wymagane'
        });
    }

    //sprawdzenie czy login lub email jest juz zajety
    const user = await get(
        'SELECT * FROM USERS WHERE username = ? OR email = ?',
        [username, email]
    );

    //jesli promise zwrocil dane
    if(user){
        return null;
    }

    //zahashowanie hasla
    const passwordHash = await bcrypt.hash(password, 10);

    //zapisanie uzytkownika do bazy
    const result = await run(
        'INSERT INTO USERS (username, email, password_hash) VALUES (?, ?, ?)',
        [username, email, passwordHash]
    );

    return{
        id: result.lastID,
        username: username,
        email: email
    }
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
    // if(currentlyLogged!==null){
    //     return null;
    // }else{
    //     const userFound = users.find(u => u.username === username);

    //     if (!userFound) {
    //         return null;
    //     }else{
    //         if (userFound.password_hash == password) {
    //             currentlyLogged = userFound;
    //             return userFound;
    //         }else{
    //             return null;
    //         }
    //     }        
    // }

    //sprawdzenie czy pola nie sa puste
    if (!username || !password) {
        return null
    }

    //znalezienie uzytkownika po loginie
    const user = await get(
        'SELECT * FROM USERS WHERE username = ?',
        [username]
    );

    //jesli nie znaleziono usera
    if (!user) {
        return null
    }

    //sprawdzenie czy uzytkownik posiada hash hasla
    if (!password || !user.password_hash) {
        return null;
    }

    //porownanie podanego hasla z hashem w bazie
    const poprawneHaslo = await bcrypt.compare(
        password,
        user.password_hash
    );

    //jesli haslo sie nie zgadza
    if (!poprawneHaslo) {
        return null
    }

    return {
        id: user.id,
        username: user.username,
        email: user.email
    };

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
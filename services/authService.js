import User from "../models/user.js";
import argon2 from 'argon2';
import jwt from "jsonwebtoken";
import db from "../db.js";


const JWT_SECRET = "tajny_klucz_JWT";

export let currentlyLogged = null;
// let users = [];
// // licznik id dla użytkowników
// let idForUser = 1;

const DUMMY_HASH = await argon2.hash('silne-haslo-123');

// Funkcja pobierajaca jeden rekord z bazy danych
function get(sql, params = []) {
    //utworzenie promise
    return new Promise((resolve, reject) => {
        //pobranie jednego rekordu z bazy (get)
        db.get(sql, params, function(err, row){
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
        db.run(sql, params, function(err){
            if (err){
                reject(err);
            }else{
                resolve(this);
            } 
        });
    });
}

// Jest
export async function register(username, email, password) {
    // Sprawdzam czy użytkownik o takim id (które dopiero nadam) lub email już istnieje
    //sprawdzenie czy pola nie sa puste
    if (!username || !email || !password) {
        return null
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

    // hashowanie hasła przy użyciu argon2
    const passwordHash = await argon2.hash(password);

    //zapisanie uzytkownika do bazy
    const result = await run(
        'INSERT INTO USERS (username, email, password_hash) VALUES (?, ?, ?)',
        [username, email, passwordHash]
    );

    console.log(username, email, passwordHash);

    return{
        id: result.lastID,
        username: username,
        email: email
    }

}



// Jest
export async function login(username, password) {

    //sprawdzenie czy pola nie sa puste
    if (!username || !password) {
        return null
    }

    //znalezienie uzytkownika po loginie
    const user = await get(
        'SELECT * FROM USERS WHERE username = ?',
        [username]
    );

    //sprawdzenie czy uzytkownik posiada hash hasla
    // if (!password || !user.password_hash) {
    //     return null;
    // }

    //sprawdzenie czy haslo jest poprawne
    const valid = await argon2.verify(user?.password_hash ?? DUMMY_HASH, password);

    //jesli cos jest nie tak z userem albo ze sprawdzonym haslem
    if(!user || !valid) {
        return null;
    }

    //stworzenie tokena JWT na 15 minut z id i username
    const accessToken = jwt.sign(
    { id: user.id, username: user.username }, 
        JWT_SECRET, 
        {
            expiresIn: '15m',
            algorithm: 'HS256'
        }
    );

    //zwrocenie obiektu z danymi usera oraz tokenem
    return { 
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }, 
        accessToken 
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
//AKTUALNIE TOKEN DZIALA NA FRONCIE TYLKO WIEC WYLOGOWYWANIE BACKENDU JEST ZBEDNE.
//ZOSTALO BO GENEERUJE BLEDY M.IN. Z IMPORTAMI
//ZOSTAWILEM BO I TAK NIE PRZESZKADZA
export function logout(token) {
    
    return true;
}
import Database from "better-sqlite3";
const db = new Database("data/sqlite.db");
const users = db.prepare("SELECT * FROM users").all();
console.log(users);

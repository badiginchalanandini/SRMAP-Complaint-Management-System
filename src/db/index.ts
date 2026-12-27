import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const sqlite = new Database(path.join(dbDir, "sqlite.db"));
sqlite.pragma('journal_mode = WAL');
export const db = drizzle(sqlite, { schema });

// Initialize database tables
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    registration_number TEXT UNIQUE,
    password TEXT NOT NULL,
    is_default_password INTEGER NOT NULL DEFAULT 1,
    role TEXT NOT NULL,
    mobile_number TEXT,
    department TEXT,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id TEXT NOT NULL UNIQUE,
    user_id INTEGER,
    school TEXT NOT NULL,
    program TEXT NOT NULL,
    department TEXT NOT NULL,
    section TEXT NOT NULL,
    registration_number TEXT NOT NULL,
    block TEXT NOT NULL,
    floor TEXT NOT NULL,
    room_number TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    priority TEXT NOT NULL,
    media_url TEXT,
    is_anonymous INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Pending',
    assigned_department TEXT,
    technician_id INTEGER,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (technician_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS feedbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    complaint_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    comments TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS faculty_feedbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    is_anonymous INTEGER NOT NULL DEFAULT 0,
    faculty_name TEXT NOT NULL,
    department TEXT NOT NULL,
    subject TEXT NOT NULL,
    rating INTEGER NOT NULL,
    comments TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

try {
  sqlite.exec(`ALTER TABLE users ADD COLUMN registration_number TEXT;`);
  sqlite.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_reg_num ON users(registration_number);`);
} catch (e) {
  // Column might already exist
}

try {
  sqlite.exec(`ALTER TABLE users ADD COLUMN is_default_password INTEGER NOT NULL DEFAULT 1;`);
} catch (e) {
  // Column might already exist
}

try {
  sqlite.exec(`ALTER TABLE faculty_feedbacks ADD COLUMN department TEXT NOT NULL DEFAULT 'General';`);
} catch (e) {
  // Column might already exist
}

import bcrypt from "bcryptjs";

// Seed predefined users
const seedUsers = () => {
  const count = sqlite.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student' AND registration_number IS NOT NULL").get() as { count: number };
  
  if (count.count < 10) {
    console.log("Seeding predefined users...");
    const insertUser = sqlite.prepare(`
      INSERT INTO users (name, email, registration_number, password, is_default_password, role, created_at)
      VALUES (?, ?, ?, ?, 1, 'student', ?)
    `);
    
    const now = Date.now();
    
    for (let i = 1; i <= 10; i++) {
      const regNum = `AP2411001199${i - 1}`; // AP24110011990 to AP24110011999
      const last5 = regNum.slice(-5);
      const hashedPassword = bcrypt.hashSync(last5, 10);
      
      try {
        insertUser.run(`Student ${i}`, `student${i}@srmap.edu.in`, regNum, hashedPassword, now);
      } catch (e) {
        // Might already exist
      }
    }
    console.log("Seeding complete.");
  }

  // Seed HOD and Faculty
  const hodCount = sqlite.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'hod'").get() as { count: number };
  if (hodCount.count === 0) {
    console.log("Seeding HOD and Faculty users...");
    const insertUser = sqlite.prepare(`
      INSERT INTO users (name, email, registration_number, password, is_default_password, role, department, created_at)
      VALUES (?, ?, ?, ?, 0, ?, ?, ?)
    `);
    
    const now = Date.now();
    const hashedPass = bcrypt.hashSync("password123", 10);

    // HODs
    insertUser.run("Dr. Rajesh (CSE HOD)", "rajesh.cse@srmap.edu.in", "HODCSE01", hashedPass, "hod", "CSE", now);
    insertUser.run("Dr. Anita (ECE HOD)", "anita.ece@srmap.edu.in", "HODECE01", hashedPass, "hod", "ECE", now);

    // Faculty
    insertUser.run("Prof. Suresh", "suresh@srmap.edu.in", "FACCSE01", hashedPass, "faculty", "CSE", now);
    insertUser.run("Prof. Meena", "meena@srmap.edu.in", "FACECE01", hashedPass, "faculty", "ECE", now);
    
    console.log("HOD and Faculty seeding complete.");
  }
};

if (
  process.env.SEED_DEMO_USERS === "true" &&
  process.env.NODE_ENV !== "production"
) {
  seedUsers();
}

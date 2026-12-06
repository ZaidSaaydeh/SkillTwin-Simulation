import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
export function storage(file) {
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=3000;
 CREATE TABLE IF NOT EXISTS owners (id TEXT PRIMARY KEY);
 CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES owners(id),unit TEXT NOT NULL,demo INTEGER NOT NULL,creation_key TEXT NOT NULL, UNIQUE(owner,creation_key));
 CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY,session TEXT REFERENCES sessions(id),num INTEGER,body TEXT NOT NULL,UNIQUE(session,num));
 CREATE TABLE IF NOT EXISTS events (attempt TEXT REFERENCES attempts(id),seq INTEGER,body TEXT NOT NULL,PRIMARY KEY(attempt,seq));
 CREATE TABLE IF NOT EXISTS requests (owner TEXT,req TEXT,signature TEXT,attempt TEXT,status INTEGER,code TEXT,PRIMARY KEY(owner,req));
 CREATE TABLE IF NOT EXISTS teacher_notes (owner TEXT NOT NULL REFERENCES owners(id),attempt TEXT NOT NULL,note TEXT NOT NULL,updated TEXT NOT NULL,PRIMARY KEY(owner,attempt));`);
  return db;
}
export function atomic(db, fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const v = fn();
    db.exec("COMMIT");
    return v;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

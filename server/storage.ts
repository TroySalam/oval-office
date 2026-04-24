import { leaderboard } from '@shared/schema';
import type { Leaderboard, InsertLeaderboard } from '@shared/schema';
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import { desc, sql } from "drizzle-orm";

const sqlite = new Database("data.db");
sqlite.pragma("journal_mode = WAL");

// Ensure table exists
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS leaderboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_name TEXT NOT NULL,
    scenario TEXT NOT NULL,
    final_year INTEGER NOT NULL,
    final_month INTEGER NOT NULL,
    score INTEGER NOT NULL,
    win_conditions TEXT NOT NULL,
    outcome TEXT NOT NULL,
    gdp REAL NOT NULL,
    debt REAL NOT NULL,
    approval REAL NOT NULL,
    created_at INTEGER NOT NULL
  )
`);

export const db = drizzle(sqlite);

export interface IStorage {
  addRun(run: InsertLeaderboard): Promise<Leaderboard>;
  getTopRuns(limit?: number): Promise<Leaderboard[]>;
}

export class DatabaseStorage implements IStorage {
  async addRun(run: InsertLeaderboard): Promise<Leaderboard> {
    return db
      .insert(leaderboard)
      .values({ ...run, createdAt: Date.now() })
      .returning()
      .get();
  }
  async getTopRuns(limit = 25): Promise<Leaderboard[]> {
    return db
      .select()
      .from(leaderboard)
      .orderBy(desc(leaderboard.score))
      .limit(limit)
      .all();
  }
}

export const storage = new DatabaseStorage();

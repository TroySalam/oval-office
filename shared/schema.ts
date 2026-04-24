import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const leaderboard = sqliteTable("leaderboard", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerName: text("player_name").notNull(),
  scenario: text("scenario").notNull(),       // "2008" | "2020" | "2024" | "2030"
  finalYear: integer("final_year").notNull(),
  finalMonth: integer("final_month").notNull(),
  score: integer("score").notNull(),
  winConditions: text("win_conditions").notNull(),   // JSON array of conditions met
  outcome: text("outcome").notNull(),         // "victory" | "defeat" | "retired"
  gdp: real("gdp").notNull(),
  debt: real("debt").notNull(),
  approval: real("approval").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const insertLeaderboardSchema = createInsertSchema(leaderboard).omit({
  id: true,
  createdAt: true,
});

export type InsertLeaderboard = z.infer<typeof insertLeaderboardSchema>;
export type Leaderboard = typeof leaderboard.$inferSelect;

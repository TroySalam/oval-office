import type { Express } from "express";
import type { Server } from 'node:http';
import { storage } from "./storage";
import { insertLeaderboardSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/leaderboard", async (_req, res) => {
    const runs = await storage.getTopRuns(50);
    res.json(runs);
  });

  app.post("/api/leaderboard", async (req, res) => {
    const parsed = insertLeaderboardSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.format() });
      return;
    }
    const run = await storage.addRun(parsed.data);
    res.json(run);
  });

  return httpServer;
}

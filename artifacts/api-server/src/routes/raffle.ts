import { Router } from "express";
import { db, raffleEntriesTable, raffleWinnersTable, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { DrawRaffleBody } from "@workspace/api-zod";

export const raffleRouter = Router();

// GET /raffle/entries
raffleRouter.get("/entries", async (req, res) => {
  try {
    const entries = await db.select().from(raffleEntriesTable);
    const participants = await db.select().from(participantsTable);
    const participantMap = new Map(participants.map((p) => [p.id, p.fullName]));

    const enriched = entries.map((e) => ({
      ...e,
      participantName: participantMap.get(e.participantId) ?? "Unknown",
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Failed to list raffle entries" });
  }
});

// POST /raffle/draw
raffleRouter.post("/draw", async (req, res) => {
  try {
    const parsed = DrawRaffleBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const entries = await db.select().from(raffleEntriesTable);
    if (entries.length === 0) {
      return res.status(400).json({ error: "No raffle entries" });
    }

    const winner = entries[Math.floor(Math.random() * entries.length)];
    const [raffleWinner] = await db
      .insert(raffleWinnersTable)
      .values({
        raffleEntryId: winner.id,
        prize: parsed.data.prize,
      })
      .returning();

    const participants = await db.select().from(participantsTable);
    const participant = participants.find((p) => p.id === winner.participantId);

    res.json({
      ...raffleWinner,
      participantName: participant?.fullName ?? "Unknown",
      raffleNumber: winner.raffleNumber,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to draw raffle" });
  }
});

// GET /raffle/winners
raffleRouter.get("/winners", async (req, res) => {
  try {
    const winners = await db
      .select()
      .from(raffleWinnersTable)
      .orderBy(raffleWinnersTable.drawnAt);

    const entries = await db.select().from(raffleEntriesTable);
    const participants = await db.select().from(participantsTable);
    const participantMap = new Map(participants.map((p) => [p.id, p.fullName]));
    const entryMap = new Map(entries.map((e) => [e.id, e]));

    const enriched = winners.map((w) => {
      const entry = entryMap.get(w.raffleEntryId);
      return {
        ...w,
        participantName: entry ? (participantMap.get(entry.participantId) ?? "Unknown") : "Unknown",
        raffleNumber: entry?.raffleNumber ?? "",
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Failed to list raffle winners" });
  }
});

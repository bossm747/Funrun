import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const raffleEntriesTable = pgTable("raffle_entries", {
  id: serial("id").primaryKey(),
  participantId: integer("participant_id").notNull(),
  raffleNumber: text("raffle_number").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const raffleWinnersTable = pgTable("raffle_winners", {
  id: serial("id").primaryKey(),
  raffleEntryId: integer("raffle_entry_id").notNull(),
  prize: text("prize").notNull(),
  drawnAt: timestamp("drawn_at").notNull().defaultNow(),
});

export const insertRaffleEntrySchema = createInsertSchema(raffleEntriesTable).omit({
  id: true,
  createdAt: true,
});

export type InsertRaffleEntry = z.infer<typeof insertRaffleEntrySchema>;
export type RaffleEntry = typeof raffleEntriesTable.$inferSelect;
export type RaffleWinner = typeof raffleWinnersTable.$inferSelect;

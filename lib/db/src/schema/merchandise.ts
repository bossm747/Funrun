import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const merchandiseTable = pgTable("merchandise", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // Singlet, Bib, Medal, NeckTube, Certificate, Snacks, Cap, Sticker
  totalStock: integer("total_stock").notNull().default(0),
  released: integer("released").notNull().default(0),
  reserved: integer("reserved").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertMerchandiseSchema = createInsertSchema(merchandiseTable).omit({
  id: true,
  createdAt: true,
});

export type InsertMerchandise = z.infer<typeof insertMerchandiseSchema>;
export type Merchandise = typeof merchandiseTable.$inferSelect;

import { pgTable, serial, text, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const participantsTable = pgTable("participants", {
  id: serial("id").primaryKey(),
  registrationNumber: text("registration_number").unique(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  mobile: text("mobile").notNull(),
  gender: text("gender").notNull(),
  birthday: text("birthday").notNull(),
  address: text("address").notNull(),
  category: text("category").notNull(), // 3KM, 5KM, 10KM, VIP
  shirtSize: text("shirt_size").notNull(), // XS, S, M, L, XL, XXL
  emergencyName: text("emergency_name").notNull(),
  emergencyRelationship: text("emergency_relationship").notNull(),
  emergencyNumber: text("emergency_number").notNull(),
  paymentMethod: text("payment_method").notNull(), // GCash, BankTransfer, Cash
  paymentStatus: text("payment_status").notNull().default("pending"), // pending, approved, rejected
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  bibNumber: text("bib_number"),
  checkedIn: boolean("checked_in").notNull().default(false),
  checkedInAt: timestamp("checked_in_at"),
  waiverSigned: boolean("waiver_signed").notNull().default(false),
  receiptUrl: text("receipt_url"),
  qrCode: text("qr_code"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at"),
});

export const insertParticipantSchema = createInsertSchema(participantsTable).omit({
  id: true,
  registrationNumber: true,
  paymentStatus: true,
  status: true,
  bibNumber: true,
  checkedIn: true,
  checkedInAt: true,
  qrCode: true,
  createdAt: true,
  updatedAt: true,
});

export const selectParticipantSchema = createSelectSchema(participantsTable);
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participantsTable.$inferSelect;

import { Router } from "express";
import { db, merchandiseTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ReleaseMerchandiseBody } from "@workspace/api-zod";

export const merchandiseRouter = Router();

merchandiseRouter.get("/", async (req, res) => {
  try {
    const items = await db.select().from(merchandiseTable).orderBy(merchandiseTable.id);
    const enriched = items.map((item) => ({
      ...item,
      remaining: item.totalStock - item.released - item.reserved,
    }));
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Failed to list merchandise" });
  }
});

merchandiseRouter.post("/:id/release", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = ReleaseMerchandiseBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const [item] = await db.select().from(merchandiseTable).where(eq(merchandiseTable.id, id));
    if (!item) {
      return res.status(404).json({ error: "Merchandise item not found" });
    }

    const [updated] = await db
      .update(merchandiseTable)
      .set({ released: item.released + parsed.data.quantity })
      .where(eq(merchandiseTable.id, id))
      .returning();

    res.json({
      ...updated,
      remaining: updated.totalStock - updated.released - updated.reserved,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to release merchandise" });
  }
});

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { participantsRouter } from "./participants";
import { paymentsRouter } from "./payments";
import { checkinsRouter } from "./checkins";
import { statsRouter } from "./stats";
import { announcementsRouter } from "./announcements";
import { sponsorsRouter } from "./sponsors";
import { raffleRouter } from "./raffle";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/participants", participantsRouter);
router.use("/payments", paymentsRouter);
router.use("/checkins", checkinsRouter);
router.use("/stats", statsRouter);
router.use("/announcements", announcementsRouter);
router.use("/sponsors", sponsorsRouter);
router.use("/raffle", raffleRouter);

export default router;

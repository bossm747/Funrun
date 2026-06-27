import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { participantsRouter } from "./participants";
import { paymentsRouter } from "./payments";
import { checkinsRouter } from "./checkins";
import { statsRouter } from "./stats";
import { announcementsRouter } from "./announcements";
import { sponsorsRouter } from "./sponsors";
import { raffleRouter } from "./raffle";
import { incidentsRouter } from "./incidents";
import { merchandiseRouter } from "./merchandise";
import { certificatesRouter } from "./certificates";
import { staffRouter } from "./staff";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/participants", participantsRouter);
router.use("/payments", paymentsRouter);
router.use("/checkins", checkinsRouter);
router.use("/stats", statsRouter);
router.use("/announcements", announcementsRouter);
router.use("/sponsors", sponsorsRouter);
router.use("/raffle", raffleRouter);
router.use("/incidents", incidentsRouter);
router.use("/merchandise", merchandiseRouter);
router.use("/certificates", certificatesRouter);
router.use("/staff", staffRouter);

export default router;

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import analyzeRouter from "./analyze";
import sourcesRouter from "./sources";
import reportsRouter from "./reports";
import communityRouter from "./community";
import trendingRouter from "./trending";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(analyzeRouter);
router.use(sourcesRouter);
router.use(reportsRouter);
router.use(communityRouter);
router.use(trendingRouter);
router.use(adminRouter);

export default router;

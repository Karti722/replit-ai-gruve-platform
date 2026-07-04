import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import projectsRouter from "./projects";
import chatRouter from "./chat";
import documentsRouter from "./documents";
import workflowsRouter from "./workflows";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(projectsRouter);
router.use(chatRouter);
router.use(documentsRouter);
router.use(workflowsRouter);

export default router;

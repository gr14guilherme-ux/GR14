import { Router, type IRouter } from "express";
import healthRouter from "./health";
import foodRouter from "./food";
import authRouter from "./auth";
import pushRouter from "./push";

const router: IRouter = Router();

router.use(healthRouter);
router.use(foodRouter);
router.use(authRouter);
router.use(pushRouter);

export default router;

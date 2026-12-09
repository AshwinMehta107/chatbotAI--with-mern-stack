import express from "express";
import { protect } from "../middleware/auth.js";
import { getPlans, purchasePlan } from "../controllers/creditController.js";

const creditsRouter = express.Router()

creditsRouter.get('/plan', getPlans)
creditsRouter.post('/purchase', protect,purchasePlan)

export default creditsRouter
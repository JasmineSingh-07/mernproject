import express from "express";
import { recommendProperties, recommendPropertiesAI } from "../controllers/recommendController.js";

const router = express.Router();

router.post("/", recommendProperties);
router.post("/ai", recommendPropertiesAI);

export default router;

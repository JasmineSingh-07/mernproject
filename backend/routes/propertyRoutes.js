import express from "express";
import {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getStats,
} from "../controllers/propertyController.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.get("/stats/summary", protect, adminOnly, getStats);
router.get("/", getProperties);
router.get("/:id", getPropertyById);
router.post("/", protect, adminOnly, createProperty);
router.put("/:id", protect, adminOnly, updateProperty);
router.delete("/:id", protect, adminOnly, deleteProperty);

export default router;

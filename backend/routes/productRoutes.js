import { Router } from "express";
import {
  listProducts,
  getProduct,
  suggestions,
  relatedProducts,
} from "../controllers/productController.js";
const router = Router();
router.use((_req, res, next) => {
  res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=120");
  next();
});
router.get("/search", suggestions);
router.get("/related", relatedProducts);
router.get("/", listProducts);
router.get("/:id", getProduct);
export default router;

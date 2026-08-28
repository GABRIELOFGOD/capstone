import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth.middleware";
import * as controller from "../controller/catalog.controller";

const router = Router();
const admin = [authenticate, requireRole(Role.ADMIN)];

router.get("/categories", controller.listCategories);
router.post("/categories", admin, controller.createCategory);
router.patch("/categories/:id", admin, controller.updateCategory);
router.delete("/categories/:id", admin, controller.deleteCategory);

router.get("/products", controller.listProducts);
router.get("/products/:idOrSlug", controller.getProduct);
router.post("/products", admin, controller.createProduct);
router.patch("/products/:id", admin, controller.updateProduct);
router.delete("/products/:id", admin, controller.deleteProduct);

export default router;
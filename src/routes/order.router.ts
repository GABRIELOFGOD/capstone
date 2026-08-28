import { Router } from "express";
import { Role } from "@prisma/client";
import { authenticate, requireRole } from "../middleware/auth.middleware";
import * as controller from "../controller/order.controller";
const router = Router(); router.use(authenticate);
router.post("/", controller.checkout); router.get("/", controller.listOrders);
router.get("/admin/all", requireRole(Role.ADMIN), controller.listAllOrders); router.patch("/admin/:id/status", requireRole(Role.ADMIN), controller.updateOrderStatus);
router.get("/:id", controller.getOrder); router.patch("/:id/cancel", controller.cancelOrder);
export default router;
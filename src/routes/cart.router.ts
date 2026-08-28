import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import * as controller from "../controller/cart.controller";
const router = Router(); router.use(authenticate);
router.get("/", controller.viewCart); router.post("/items", controller.addItem); router.patch("/items/:productId", controller.updateItem); router.delete("/items/:productId", controller.removeItem); router.delete("/", controller.clearCart);
export default router;
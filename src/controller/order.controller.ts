import { OrderStatus, PaymentStatus, Prisma } from "@prisma/client";
import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { catchAsync } from "../utils/catchAsynchronous";
import { StatusCode } from "../utils/statusCode";

const orderInclude = { items: { include: { product: { select: { id: true, name: true, slug: true } } } } } as const;
export const checkout = catchAsync(async (req: Request, res: Response) => {
  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({ where: { userId: req.user!.userId }, include: { items: true } });
    if (!cart || !cart.items.length) throw Object.assign(new Error("Cart is empty."), { statusCode: StatusCode.BAD_REQUEST });
    let total = new Prisma.Decimal(0); const items: { productId: string; quantity: number; price: Prisma.Decimal }[] = [];
    for (const cartItem of cart.items) {
      const product = await tx.product.findUnique({ where: { id: cartItem.productId } });
      if (!product || product.stock < cartItem.quantity) throw Object.assign(new Error(`Insufficient stock for ${cartItem.productId}.`), { statusCode: StatusCode.BAD_REQUEST });
      await tx.product.update({ where: { id: product.id }, data: { stock: { decrement: cartItem.quantity } } });
      items.push({ productId: product.id, quantity: cartItem.quantity, price: product.price }); total = total.add(product.price.mul(cartItem.quantity));
    }
    const created = await tx.order.create({ data: { userId: req.user!.userId, shippingAddress: typeof req.body.shippingAddress === "string" ? req.body.shippingAddress : undefined, total, items: { create: items } }, include: orderInclude });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } }); await tx.cart.update({ where: { id: cart.id }, data: { status: "CONVERTED" } }); return created;
  });
  return res.status(StatusCode.CREATED).json({ order });
});
export const listOrders = catchAsync(async (req: Request, res: Response) => res.json({ orders: await prisma.order.findMany({ where: { userId: req.user!.userId }, include: orderInclude, orderBy: { createdAt: "desc" } }) }));
export const getOrder = catchAsync(async (req: Request, res: Response) => { const order = await prisma.order.findFirst({ where: { id: String(req.params.id), userId: req.user!.userId }, include: orderInclude }); if (!order) return res.status(StatusCode.NOT_FOUND).json({ message: "Order not found." }); return res.json({ order }); });
export const cancelOrder = catchAsync(async (req: Request, res: Response) => {
  const order = await prisma.order.findFirst({ where: { id: String(req.params.id), userId: req.user!.userId }, include: { items: true } });
  if (!order) return res.status(StatusCode.NOT_FOUND).json({ message: "Order not found." });
  if (order.status !== OrderStatus.PENDING && order.status !== OrderStatus.PAID) return res.status(StatusCode.BAD_REQUEST).json({ message: "This order cannot be cancelled." });
  const cancelled = await prisma.$transaction(async (tx) => {
    for (const item of order.items) await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    return tx.order.update({ where: { id: order.id }, data: { status: OrderStatus.CANCELLED, paymentStatus: order.paymentStatus === PaymentStatus.PAID ? PaymentStatus.REFUNDED : order.paymentStatus }, include: orderInclude });
  });
  return res.json({ order: cancelled });
});
export const listAllOrders = catchAsync(async (_req: Request, res: Response) => res.json({ orders: await prisma.order.findMany({ include: orderInclude, orderBy: { createdAt: "desc" } }) }));
export const updateOrderStatus = catchAsync(async (req: Request, res: Response) => { if (!Object.values(OrderStatus).includes(req.body.status)) return res.status(StatusCode.BAD_REQUEST).json({ message: "Invalid order status." }); const order = await prisma.order.update({ where: { id: String(req.params.id) }, data: { status: req.body.status }, include: orderInclude }); return res.json({ order }); });
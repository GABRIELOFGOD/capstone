import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { catchAsync } from "../utils/catchAsynchronous";
import { StatusCode } from "../utils/statusCode";

const include = { items: { include: { product: { include: { images: true } } }, orderBy: { createdAt: "asc" as const } } } as const;
const getCart = (userId: string) => prisma.cart.upsert({ where: { userId }, create: { userId }, update: {}, include });

export const viewCart = catchAsync(async (req: Request, res: Response) => res.json({ cart: await getCart(req.user!.userId) }));
export const addItem = catchAsync(async (req: Request, res: Response) => {
  const productId = String(req.body.productId); const quantity = Number(req.body.quantity);
  if (!productId || !Number.isInteger(quantity) || quantity < 1) return res.status(StatusCode.BAD_REQUEST).json({ message: "Product ID and a positive integer quantity are required." });
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return res.status(StatusCode.NOT_FOUND).json({ message: "Product not found." });
  if (product.stock < quantity) return res.status(StatusCode.BAD_REQUEST).json({ message: "Insufficient stock." });
  const cart = await prisma.cart.upsert({ where: { userId: req.user!.userId }, create: { userId: req.user!.userId }, update: {} });
  const item = await prisma.cartItem.upsert({ where: { cartId_productId: { cartId: cart.id, productId } }, create: { cartId: cart.id, productId, quantity, price: product.price }, update: { quantity: { increment: quantity }, price: product.price } });
  return res.status(StatusCode.CREATED).json({ item, cart: await getCart(req.user!.userId) });
});
export const updateItem = catchAsync(async (req: Request, res: Response) => {
  const quantity = Number(req.body.quantity); if (!Number.isInteger(quantity) || quantity < 1) return res.status(StatusCode.BAD_REQUEST).json({ message: "Quantity must be a positive integer." });
  const productId = String(req.params.productId);
  const product = await prisma.product.findUnique({ where: { id: productId } }); if (!product) return res.status(StatusCode.NOT_FOUND).json({ message: "Product not found." });
  if (product.stock < quantity) return res.status(StatusCode.BAD_REQUEST).json({ message: "Insufficient stock." });
  const cart = await prisma.cart.findUnique({ where: { userId: req.user!.userId } }); if (!cart) return res.status(StatusCode.NOT_FOUND).json({ message: "Cart item not found." });
  await prisma.cartItem.update({ where: { cartId_productId: { cartId: cart.id, productId } }, data: { quantity, price: product.price } }); return res.json({ cart: await getCart(req.user!.userId) });
});
export const removeItem = catchAsync(async (req: Request, res: Response) => { const cart = await prisma.cart.findUnique({ where: { userId: req.user!.userId } }); if (!cart) return res.status(StatusCode.NOT_FOUND).json({ message: "Cart item not found." }); await prisma.cartItem.delete({ where: { cartId_productId: { cartId: cart.id, productId: String(req.params.productId) } } }); return res.json({ cart: await getCart(req.user!.userId) }); });
export const clearCart = catchAsync(async (req: Request, res: Response) => { const cart = await prisma.cart.findUnique({ where: { userId: req.user!.userId } }); if (cart) await prisma.cartItem.deleteMany({ where: { cartId: cart.id } }); return res.status(StatusCode.NO_CONTENT).send(); });
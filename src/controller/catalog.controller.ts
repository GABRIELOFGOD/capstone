import { Request, Response } from "express";
import { prisma } from "../config/prisma";
import { catchAsync } from "../utils/catchAsynchronous";
import { StatusCode } from "../utils/statusCode";

const productInclude = { category: true, images: true, seller: { select: { id: true, name: true } } } as const;

const slugify = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const listCategories = catchAsync(async (_req: Request, res: Response) => res.json({ categories: await prisma.category.findMany({ orderBy: { name: "asc" } }) }));

export const createCategory = catchAsync(async (req: Request, res: Response) => {
  const { name, slug } = req.body;
  if (typeof name !== "string" || !name.trim()) return res.status(StatusCode.BAD_REQUEST).json({ message: "Category name is required." });
  const category = await prisma.category.create({ data: { name: name.trim(), slug: slugify(slug || name) } });
  return res.status(StatusCode.CREATED).json({ category });
});

export const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const { name, slug } = req.body;
  const category = await prisma.category.update({ where: { id: String(req.params.id) }, data: { ...(name ? { name: name.trim() } : {}), ...(slug ? { slug: slugify(slug) } : {}) } });
  return res.json({ category });
});

export const deleteCategory = catchAsync(async (req: Request, res: Response) => { await prisma.category.delete({ where: { id: String(req.params.id) } }); return res.status(StatusCode.NO_CONTENT).send(); });

export const listProducts = catchAsync(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1); const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const search = typeof req.query.search === "string" ? req.query.search : undefined;
  const categoryId = typeof req.query.categoryId === "string" ? req.query.categoryId : undefined;
  const where = { ...(categoryId ? { categoryId } : {}), ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { description: { contains: search, mode: "insensitive" as const } }] } : {}) };
  const [products, total] = await prisma.$transaction([prisma.product.findMany({ where, include: productInclude, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }), prisma.product.count({ where })]);
  return res.json({ products, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getProduct = catchAsync(async (req: Request, res: Response) => {
  const idOrSlug = String(req.params.idOrSlug);
  const product = await prisma.product.findFirst({ where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] }, include: productInclude });
  if (!product) return res.status(StatusCode.NOT_FOUND).json({ message: "Product not found." }); return res.json({ product });
});

export const createProduct = catchAsync(async (req: Request, res: Response) => {
  const { name, slug, description, price, stock, sku, categoryId, images } = req.body;
  if (typeof name !== "string" || !name.trim() || Number(price) < 0 || !Number.isInteger(Number(stock)) || Number(stock) < 0) return res.status(StatusCode.BAD_REQUEST).json({ message: "Name, non-negative price, and non-negative integer stock are required." });
  const product = await prisma.product.create({ data: { name: name.trim(), slug: slugify(slug || name), description, price: String(price), stock: Number(stock), sku, categoryId, sellerId: req.user!.userId, images: Array.isArray(images) ? { create: images.filter((image: any) => typeof image.url === "string").map((image: any) => ({ url: image.url, alt: image.alt })) } : undefined }, include: productInclude });
  return res.status(StatusCode.CREATED).json({ product });
});

export const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const { name, slug, description, price, stock, sku, categoryId } = req.body;
  const product = await prisma.product.update({ where: { id: String(req.params.id) }, data: { ...(name ? { name: name.trim() } : {}), ...(slug ? { slug: slugify(slug) } : {}), ...(description !== undefined ? { description } : {}), ...(price !== undefined ? { price: String(price) } : {}), ...(stock !== undefined ? { stock: Number(stock) } : {}), ...(sku !== undefined ? { sku } : {}), ...(categoryId !== undefined ? { categoryId } : {}) }, include: productInclude });
  return res.json({ product });
});

export const deleteProduct = catchAsync(async (req: Request, res: Response) => { await prisma.product.delete({ where: { id: String(req.params.id) } }); return res.status(StatusCode.NO_CONTENT).send(); });
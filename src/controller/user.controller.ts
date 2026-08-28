import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../config/prisma";
import { catchAsync } from "../utils/catchAsynchronous";
import { StatusCode } from "../utils/statusCode";

const userSelect = { id: true, name: true, email: true, role: true, createdAt: true, updatedAt: true } as const;

export const getProfile = catchAsync(async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.userId }, select: userSelect });
  if (!user) return res.status(StatusCode.NOT_FOUND).json({ message: "User not found." });
  return res.json({ user });
});

export const updateProfile = catchAsync(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if (name !== undefined && (typeof name !== "string" || !/^[a-zA-Z\s]+$/.test(name.trim()))) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Name must contain only letters and spaces." });
  }
  if (email !== undefined && (typeof email !== "string" || !email.includes("@"))) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Invalid email format." });
  }
  if (password !== undefined && (typeof password !== "string" || password.length < 6)) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Password must be at least 6 characters long." });
  }
  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: {
      ...(name !== undefined ? { name: name.trim() } : {}),
      ...(email !== undefined ? { email: email.trim().toLowerCase() } : {}),
      ...(password !== undefined ? { password: await bcrypt.hash(password, 12) } : {}),
    },
    select: userSelect,
  });
  return res.json({ message: "Profile updated successfully.", user });
});
import { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { StatusCode } from "../utils/statusCode";
import { validEmail, validPassword } from "../utils/customValidator";
import { catchAsync } from "../utils/catchAsynchronous";
import { prisma } from "../config/prisma";

export const register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { name, email, password } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : email;

  // ============== VALIDATION =============== //
  if (!name || !email || !password) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Name, email, and password are required." });
  }

  if (!/^[a-zA-Z\s]+$/.test(name)) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Name must contain only letters and spaces." });
  }

  if (!validEmail(normalizedEmail)) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Invalid email format." });
  }

  if (!validPassword(password)) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Password must be at least 6 characters long." });
  }

  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (existingUser) {
    return res.status(StatusCode.CONFLICT).json({ message: "Email already exists." });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email: normalizedEmail,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return res.status(StatusCode.CREATED).json({
    message: "User registered successfully.",
    user,
  });

});

export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : email;

  if (!email || !password) {
    return res.status(StatusCode.BAD_REQUEST).json({ message: "Email and password are required." });
  }

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    return res.status(StatusCode.UNAUTHORIZED).json({ message: "Invalid email or password." });
  }

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    return res.status(StatusCode.UNAUTHORIZED).json({ message: "Invalid email or password." });
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET as string,
    { expiresIn: "7d" }
  );

  return res.status(StatusCode.OK).json({
    message: "Login successful.",
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});
import { Role } from "@prisma/client";
import { NextFunction, Request, RequestHandler, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { StatusCode } from "../utils/statusCode";

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return secret;
};

export const authenticate: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  const authorization = req.header("authorization");
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined;

  if (!token) {
    return res.status(StatusCode.UNAUTHORIZED).json({ message: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, getSecret()) as JwtPayload;
    if (typeof payload.userId !== "string" || !Object.values(Role).includes(payload.role)) {
      return res.status(StatusCode.UNAUTHORIZED).json({ message: "Invalid authentication token." });
    }
    req.user = { userId: payload.userId, role: payload.role as Role, email: String(payload.email) };
    return next();
  } catch {
    return res.status(StatusCode.UNAUTHORIZED).json({ message: "Invalid or expired authentication token." });
  }
};

export const requireRole = (...roles: Role[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(StatusCode.FORBIDDEN).json({ message: "Insufficient permissions." });
    }
    return next();
  };
};
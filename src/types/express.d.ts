import { Role } from "@prisma/client";

declare module "express-serve-static-core" {
  interface Request {
    user?: {
      userId: string;
      role: Role;
      email: string;
    };
  }
}

declare global {
  namespace Express {
    interface User {
      userId: string;
      role: Role;
      email: string;
    }
  }
}

export { };
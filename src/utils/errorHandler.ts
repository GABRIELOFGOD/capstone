import { StatusCode } from "./statusCode";

export const globalErrorHandler = (err: any, req: any, res: any, next: any) => {
  const statusCode = err.statusCode || StatusCode.INTERNAL_SERVER_ERROR;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    status: "error",
    statusCode,
    message,
  });
}
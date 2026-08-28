import express, { Request, Response } from 'express';
import { config } from 'dotenv';
import authRouter from './routes/auth.router';
import { globalErrorHandler } from './utils/errorHandler';
import { prisma } from './config/prisma';
import userRouter from './routes/user.router';
import catalogRouter from './routes/catalog.router';
import cartRouter from './routes/cart.router';
import orderRouter from './routes/order.router';

config();

const PORT = process.env.PORT || 5000;
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', async (_req: Request, res: Response) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api', catalogRouter);
app.use('/api/cart', cartRouter);
app.use('/api/orders', orderRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

// =============== GLOBAL ERROR HANDLER =============== //
app.use(globalErrorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const databaseMiddleware = (req, res, next) => {
  req.db = prisma;
  next();
};

export { prisma };
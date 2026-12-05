import { PrismaClient } from '@prisma/client';

// Jedna instanca za celu aplikaciju. Svi moduli uvoze odavde.
export const prisma = new PrismaClient();

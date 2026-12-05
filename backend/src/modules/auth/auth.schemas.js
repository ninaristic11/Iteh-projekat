import { z } from 'zod';

export const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'Ime mora imati bar 2 znaka').max(50),
  lastName: z.string().trim().min(2, 'Prezime mora imati bar 2 znaka').max(50),
  email: z.string().trim().toLowerCase().email('Neispravan email'),
  password: z
    .string()
    .min(8, 'Lozinka mora imati bar 8 znakova')
    .regex(/[A-Z]/, 'Lozinka mora imati bar jedno veliko slovo')
    .regex(/[0-9]/, 'Lozinka mora imati bar jednu cifru'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Neispravan email'),
  password: z.string().min(1, 'Unesite lozinku'),
});

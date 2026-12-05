// Test korisnici, po jedan za svaku ulogu. Lozinka za sve: Lozinka123!
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const PASSWORD = 'Lozinka123!';

const users = [
  { firstName: 'Ana', lastName: 'Admin', email: 'admin@biblioteka.test', role: 'ADMIN' },
  { firstName: 'Marko', lastName: 'Moderator', email: 'moderator@biblioteka.test', role: 'MODERATOR' },
  { firstName: 'Bojana', lastName: 'Bibliotekar', email: 'bibliotekar@biblioteka.test', role: 'LIBRARIAN' },
  { firstName: 'Čedomir', lastName: 'Član', email: 'clan@biblioteka.test', role: 'MEMBER' },
  { firstName: 'Dejan', lastName: 'Deaktiviran', email: 'deaktiviran@biblioteka.test', role: 'MEMBER', isActive: false },
];

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash },
    });
  }
  console.log(`Seed gotov: ${users.length} korisnika, lozinka "${PASSWORD}"`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

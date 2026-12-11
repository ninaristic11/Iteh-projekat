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

// Korice sa Open Library (covers.openlibrary.org), po ID-ju korice.
const cover = (id) => `https://covers.openlibrary.org/b/id/${id}-L.jpg`;

const books = [
  { title: 'Na Drini ćuprija', coverUrl: cover(914685), publishedYear: 1945, language: 'srpski', authors: ['Ivo Andrić'], genres: ['Roman', 'Istorijski'], copies: 3 },
  { title: 'Prokleta avlija', coverUrl: cover(906901), publishedYear: 1954, language: 'srpski', authors: ['Ivo Andrić'], genres: ['Roman'], copies: 2 },
  { title: 'Derviš i smrt', coverUrl: cover(10879371), publishedYear: 1966, language: 'srpski', authors: ['Meša Selimović'], genres: ['Roman', 'Filozofski'], copies: 2 },
  { title: 'Hazarski rečnik', coverUrl: cover(15245351), publishedYear: 1984, language: 'srpski', authors: ['Milorad Pavić'], genres: ['Roman', 'Postmodernizam'], copies: 1 },
  { title: 'Ana Karenjina', coverUrl: cover(15310611), publishedYear: 1878, language: 'srpski', authors: ['Lav Tolstoj'], genres: ['Roman', 'Klasik'], copies: 2 },
  { title: 'Zločin i kazna', coverUrl: cover(13116014), publishedYear: 1866, language: 'srpski', authors: ['Fjodor Dostojevski'], genres: ['Roman', 'Klasik', 'Filozofski'], copies: 3 },
  { title: 'Clean Code', coverUrl: cover(8065615), isbn: '9780132350884', publishedYear: 2008, language: 'engleski', authors: ['Robert C. Martin'], genres: ['Programiranje'], copies: 2 },
  { title: 'The Pragmatic Programmer', coverUrl: cover(10143650), isbn: '9780135957059', publishedYear: 2019, language: 'engleski', authors: ['David Thomas', 'Andrew Hunt'], genres: ['Programiranje'], copies: 1 },
];

async function seedBooks() {
  for (const { authors, genres, copies, ...book } of books) {
    const connect = (names) => names.map((name) => ({ where: { name }, create: { name } }));
    const existing = await prisma.book.findFirst({ where: { title: book.title } });
    // knjiga iz ranijeg seed-a dobija koricu ako je još nema
    if (existing && !existing.coverUrl && book.coverUrl) {
      await prisma.book.update({ where: { id: existing.id }, data: { coverUrl: book.coverUrl } });
    }
    const saved =
      existing ??
      (await prisma.book.create({
        data: { ...book, authors: { connectOrCreate: connect(authors) }, genres: { connectOrCreate: connect(genres) } },
      }));
    for (let i = 1; i <= copies; i++) {
      const inventoryNumber = `INV-${String(saved.id).padStart(4, '0')}-${i}`;
      await prisma.copy.upsert({ where: { inventoryNumber }, update: {}, create: { inventoryNumber, bookId: saved.id } });
    }
  }
}

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { ...u, passwordHash },
    });
  }
  await seedBooks();
  console.log(`Seed gotov: ${users.length} korisnika, lozinka "${PASSWORD}"; ${books.length} knjiga`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

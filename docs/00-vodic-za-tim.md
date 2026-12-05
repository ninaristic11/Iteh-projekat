# Vodič za tim: kako da nastavite

Osnova projekta je gotova: pokretanje, baza, prijava, uloge, zaštita ruta, istorija aktivnosti i zajedničke komponente. Ovde piše šta svako od vas dobija gotovo i kako da doda svoj modul.

Pre početka pročitajte još i [`CONTRIBUTING.md`](../CONTRIBUTING.md) (Git pravila) i [`04-api-ugovor.md`](04-api-ugovor.md) (format ruta i grešaka).

## 1. Prvo pokretanje

```bash
git clone https://github.com/ninaristic11/Iteh-projekat.git
cd Iteh-projekat
docker compose up -d                 # PostgreSQL

cd backend
cp .env.example .env
npm install
npm run db:migrate                   # tabele
npm run db:seed                      # test nalozi
npm run dev                          # API na http://localhost:4000

# novi terminal
cd frontend
npm install
npm run dev                          # aplikacija na http://localhost:5173
```

Test nalozi, lozinka za sve je `Lozinka123!`:
`admin@`, `moderator@`, `bibliotekar@`, `clan@` i `deaktiviran@biblioteka.test`.

Ako nemate Docker: instalirajte PostgreSQL lokalno, napravite bazu `biblioteka` i u `.env` upišite svoj `DATABASE_URL`.

Na npm 11, ako `npm install` prijavi „install scripts not yet covered“, pokrenite `npm rebuild`. Paketi kojima je to dozvoljeno već su navedeni pod `allowScripts` u `package.json`.

## 2. Šta dobijate gotovo

| Potrebno vam je | Koristite | Gde je |
|---|---|---|
| Da ruta bude samo za prijavljene | `requireAuth` | `backend/src/middleware/auth.js` |
| Da ruta bude samo za neke uloge | `requireRole(ROLES.MEMBER)` | isto |
| Ko je poslao zahtev | `req.user.id`, `req.user.role` | posle `requireAuth` |
| Proveru podataka iz forme | `validate({ body: zodSema })`, pa `req.valid.body` | `backend/src/middleware/validate.js` |
| Da vratite grešku | `throw new AppError(409, 'KOD', 'Poruka')` | `backend/src/utils/AppError.js` |
| Da zabeležite akciju u istoriju | `await logActivity(req.user.id, 'LOAN_ISSUED', 'Loan', loan.id, {...})` | `backend/src/modules/audit/audit.service.js` |
| Pristup bazi | `import { prisma } from '../../lib/prisma.js'` | `backend/src/lib/prisma.js` |
| Poziv API-ja sa frontenda | `api.get('/books', { search })`, `api.post(...)` | `frontend/src/api/client.js` |
| Ko je ulogovan na frontendu | `const { user, hasRole } = useAuth()` | `frontend/src/context/AuthContext.jsx` |
| Stranicu samo za neke uloge | `<Route element={<ProtectedRoute roles={[ROLES.LIBRARIAN]} />}>` | `frontend/src/components/ProtectedRoute.jsx` |
| Dugme, polje forme, padajuću listu, tabelu sa paginacijom, modal za potvrdu | `Button`, `FormInput`, `FormSelect`, `DataTable`, `ConfirmModal` | `frontend/src/components/` |
| Zaglavlje stranice, poruku o ishodu, oznake uloge i statusa, ikonice | `PageHeader`, `Notice`, `RoleBadge`, `StatusBadge`, `Icon` | `frontend/src/components/` |

Uloge su `MEMBER` (član), `LIBRARIAN` (bibliotekar), `MODERATOR` i `ADMIN`. Ko šta sme, piše u [`01-uloge-i-permisije.md`](01-uloge-i-permisije.md). **Pozajmljuje samo `MEMBER`.**

## 3. Kako se dodaje modul (korak po korak)

Primer je katalog (Osoba 2). Ostali rade isto, samo sa svojim imenima.

**Korak 1: model u `backend/prisma/schema.prisma`** (dopisati ispod postojećih)

```prisma
model Book {
  id        Int      @id @default(autoincrement())
  title     String
  isbn      String?  @unique
  copies    Copy[]
  createdAt DateTime @default(now())
}

enum CopyStatus {
  AVAILABLE
  RESERVED
  LOANED
}

model Copy {
  id     Int        @id @default(autoincrement())
  bookId Int
  book   Book       @relation(fields: [bookId], references: [id])
  status CopyStatus @default(AVAILABLE)
}
```

Zatim migracija (fajl iz `prisma/migrations/` ide u commit):

```bash
cd backend && npm run db:migrate -- --name catalog
```

Ako model treba da veže korisnika (npr. `Loan` za Osobu 3), u `model User` dodajte suprotnu stranu veze, npr. `loans Loan[]`.

**Korak 2: servis** `backend/src/modules/catalog/catalog.service.js`: logika i rad sa bazom.

**Korak 3: rute** `backend/src/modules/catalog/catalog.routes.js`

```js
import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ROLES } from '../../constants/roles.js';
import { logActivity } from '../audit/audit.service.js';
import * as catalog from './catalog.service.js';

const router = Router();

// Katalog vide svi, i gost
router.get('/', async (req, res) => res.json(await catalog.list(req.query)));

// Dodavanje: samo bibliotekar
router.post(
  '/',
  requireAuth,
  requireRole(ROLES.LIBRARIAN),
  validate({ body: z.object({ title: z.string().min(1), isbn: z.string().optional() }) }),
  async (req, res) => {
    const book = await catalog.create(req.valid.body);
    await logActivity(req.user.id, 'BOOK_CREATED', 'Book', book.id, { title: book.title });
    res.status(201).json(book);
  },
);

export default router;
```

**Korak 4: registracija rute** u `backend/src/app.js`, na mestu gde stoji komentar za vaš modul:

```js
import catalogRoutes from './modules/catalog/catalog.routes.js';
app.use('/api/books', catalogRoutes);
```

**Korak 5: ekran** `frontend/src/features/catalog/CatalogPage.jsx`. Za liste koristite `DataTable`, za forme `FormInput` i `Button`.

**Korak 6: ruta i meni**
- `frontend/src/App.jsx`: dodajte `<Route path="/catalog" element={<CatalogPage />} />`. Ako je stranica samo za neke uloge, stavite je unutar `ProtectedRoute` sa tim ulogama.
- `frontend/src/constants/navigation.js`: otkomentarišite ili dodajte svoju stavku u `NAV_ITEMS` (pojavljuje se u bočnom meniju i kao prečica na početnoj strani). Ikonice su u `components/Icon.jsx`; ako vam treba nova, dodajte njenu SVG putanju tamo. Bez emoji-ja.

**Korak 7: naziv akcije u istoriji.** U `frontend/src/features/audit/AuditLogPage.jsx` dodajte u `ACTION_LABELS` npr. `BOOK_CREATED: 'Dodata knjiga'`.

## 4. Ko šta radi i odakle kreće

| Osoba | Prvi koraci | Zavisi od |
|---|---|---|
| **Osoba 2**: katalog i inventar | modeli `Book`, `Copy`, `Author`, `Genre`; lista i pretraga; dodavanje naslova i primeraka; Open Library po ISBN-u | ništa, **kreće odmah** |
| **Osoba 3**: pozajmice i rezervacije | modeli `Loan`, `Reservation` (`WaitlistEntry`) sa vezama ka `User` i `Copy`; izdavanje i vraćanje; red čekanja sa rokom od 24 h (node-cron) | `Copy` od Osobe 2; do tada dokumentacija i dijagrami sekvenci |
| **Osoba 4**: notifikacije, preporuke, analitika | `sendEmail(to, subject, html)` u `modules/notifications` (Brevo, SendGrid ili Mailgun), da Osoba 3 može da ga pozove; dashboard; preporuke | email servis može odmah; analitika i preporuke traže podatke Osoba 2 i 3 |

Dogovor između Osobe 3 i Osobe 4: Osoba 4 izvozi `sendEmail` i drži ga dok ne radi, a Osoba 3 ga samo poziva kada se primerak oslobodi ili kada se približi rok.

## 5. Pravila koja čuvaju projekat

- Uloga se **uvek** proverava na backendu (`requireRole`). Skrivanje dugmeta na frontendu nije zaštita.
- Kada se odjednom menja više tabela (pozajmica + status primerka), koristite `prisma.$transaction`.
- Nikad ne vraćajte `passwordHash`. Kada uključujete korisnika u odgovor, birajte polja (`select: { id, firstName, lastName, email }`).
- Ne menjajte tuđe module bez dogovora. Zajedničke fajlove (`app.js`, `App.jsx`, `navigation.js`, `schema.prisma`) menjajte samo u svom delu i pre pusha uradite `git pull`.
- Svako na kraju dodaje: svoje redove u [`05-zahtev-modul-ruta-ekran.md`](05-zahtev-modul-ruta-ekran.md), screenshotove svojih ekrana u `docs/screenshots/` i svoje use case i ostale dijagrame u `docs/dijagrami/`.

## 6. Pre predaje: checklist za svakoga

- [ ] Moj modul radi posle `git pull` i čistog pokretanja (`npm run db:reset`)
- [ ] Svaka ruta ima `requireRole` gde treba
- [ ] Važne akcije se vide u istoriji aktivnosti, sa lepim nazivom
- [ ] Napravio/la sam bar jednu reusable komponentu
- [ ] Moji redovi su u tabeli „zahtev – modul – API ruta – UI ekran“
- [ ] Moji screenshotovi i dijagrami su u `docs/`
- [ ] Commitovi su mali i imaju smislene poruke

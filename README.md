# Biblioteka

Veb aplikacija za upravljanje bibliotekom: katalog, primerci, pozajmice, rezervacije i red čekanja, notifikacije, preporuke i analitika.

**Stack:** Node.js + Express 5 · PostgreSQL + Prisma · React 19 + Vite · JWT u httpOnly kolačiću

## Pokretanje

Potrebno: Node 20+, Docker (ili lokalni PostgreSQL).

```bash
# 1. Baza
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env
npm install
npm run db:migrate      # pravi tabele
npm run db:seed         # test korisnici
npm run dev             # http://localhost:4000

# 3. Frontend (novi terminal)
cd frontend
npm install
npm run dev             # http://localhost:5173
```

### Test nalozi (lozinka za sve: `Lozinka123!`)

| Email | Uloga |
|---|---|
| admin@biblioteka.test | Administrator |
| moderator@biblioteka.test | Moderator |
| bibliotekar@biblioteka.test | Bibliotekar |
| clan@biblioteka.test | Član |
| deaktiviran@biblioteka.test | Član (deaktiviran, ne može da se prijavi) |

## Struktura

```
backend/
  prisma/schema.prisma        modeli (svaki modul dodaje svoje)
  src/modules/<modul>/        routes + service po modulu
  src/middleware/auth.js      requireAuth, requireRole
  src/modules/audit/          logActivity() — koriste svi moduli
frontend/
  src/features/<modul>/       ekrani po modulu
  src/components/             zajedničke (reusable) komponente
  src/api/client.js           HTTP klijent
  src/context/AuthContext.jsx ulogovan korisnik i uloga
docs/                         dokumentacija
```

## Moduli i zaduženja

| Modul | Osoba | Backend | Frontend |
|---|---|---|---|
| Korisnici, uloge, istorija aktivnosti | Osoba 1 | `modules/auth`, `modules/users`, `modules/audit` | `features/auth`, `features/users`, `features/audit` |
| Katalog i inventar | Osoba 2 | `modules/catalog` | `features/catalog` |
| Pozajmice i rezervacije | Osoba 3 | `modules/loans` | `features/loans` |
| Notifikacije, preporuke, analitika | Osoba 4 | `modules/notifications`, `modules/analytics` | `features/dashboard` |

**Novi u timu? Počni od [`docs/00-vodic-za-tim.md`](docs/00-vodic-za-tim.md).** Pravila rada su u [`CONTRIBUTING.md`](CONTRIBUTING.md), a ostala dokumentacija u [`docs/`](docs/).

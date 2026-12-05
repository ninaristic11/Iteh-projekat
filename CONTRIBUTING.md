# Pravila rada (za sve četiri osobe)

## Git

- `main` je uvek ispravan i pokreće se. Direktno u `main` se ne commituje.
- Svaka funkcionalnost ima svoju granu: `feature/<modul>-<opis>`, npr. `feature/loans-waitlist`, `feature/catalog-isbn-api`.
- Završena grana ide u `main` kroz merge request / pull request. Bar jedna druga osoba pogleda pre merge-a.
- Pre otvaranja MR-a: `git pull origin main` i proveri da se sve pokreće.
- Commitovi su mali i smisleni (jedna stvar po commitu). Format poruke:

```
<tip>(<modul>): <šta je urađeno>

feat(auth): login i logout sa JWT kolačićem
fix(loans): rok se računa od datuma izdavanja
docs(catalog): dijagram klasa
```

Tipovi: `feat` (nova funkcionalnost), `fix` (ispravka), `docs` (dokumentacija), `refactor`, `style` (CSS / izgled), `chore` (podešavanja, zavisnosti).

## Gde šta ide

- Backend: `backend/src/modules/<modul>/` → `<modul>.routes.js` (rute i validacija) i `<modul>.service.js` (logika i baza). Ruta se registruje u `src/app.js`.
- Modeli: `backend/prisma/schema.prisma`, posle izmene `npm run db:migrate -- --name <opis>`. **Migracije se commituju.**
- Frontend: `frontend/src/features/<modul>/`, ruta u `App.jsx`, stavka menija u `constants/navigation.js`.
- Zajedničke komponente: `frontend/src/components/`. Pre nego što napraviš novu, proveri da li postoji (`Button`, `FormInput`, `DataTable`, `ConfirmModal`).
- Dokumentacija: `docs/`, svaka osoba svoje fajlove.

## API ugovor

Detaljno u [`docs/04-api-ugovor.md`](docs/04-api-ugovor.md). Ukratko:

- Sve rute počinju sa `/api/`, imenice u množini: `/api/books`, `/api/loans/:id`.
- Zaštita: `requireAuth` i `requireRole(...)` iz `src/middleware/auth.js`. Provera uloge se **uvek** radi na backendu.
- Greška: baci `new AppError(status, 'KOD', 'Poruka')`; format odgovora je `{ "error": { "code", "message", "details" } }`.
- Važna akcija se upisuje u istoriju: `await logActivity(req.user.id, 'LOAN_ISSUED', 'Loan', loan.id, { ... })`.

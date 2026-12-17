# API ugovor (zajednička pravila)

Važi za sve module. Ko dodaje rutu, drži se ovoga.

## Rute

- Prefiks `/api`, imenice u množini, kebab-case: `/api/books`, `/api/audit-log`.
- `GET` čita, `POST` pravi, `PATCH` delimično menja, `DELETE` briše.
- Akcija koja nije CRUD je pod-ruta: `POST /api/loans/:id/return`, `PATCH /api/users/:id/status`.
- Liste primaju `page` i `pageSize` i vraćaju:

```json
{ "items": [], "total": 42, "page": 1, "pageSize": 20, "totalPages": 3 }
```

## Greške

Uvek isti oblik:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Podaci nisu ispravni", "details": [{ "field": "email", "message": "Neispravan email" }] } }
```

| Status | Kada |
|---|---|
| 400 | neispravan zahtev (pogrešan JSON, nedozvoljena akcija nad sobom) |
| 401 | nije prijavljen / token istekao |
| 403 | nema dozvolu ili je nalog deaktiviran |
| 404 | resurs ne postoji |
| 409 | konflikt (email zauzet, primerak već izdat) |
| 422 | validacija nije prošla (`details` po polju) |
| 500 | greška na serveru |

U kodu: `throw new AppError(409, 'COPY_NOT_AVAILABLE', 'Primerak nije dostupan')`. Express 5 sam hvata greške iz `async` funkcija.

## Zaštita ruta

```js
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { ROLES } from '../../constants/roles.js';

router.post('/', requireAuth, requireRole(ROLES.MEMBER), handler);            // samo član
router.post('/:id/return', requireAuth, requireRole(ROLES.LIBRARIAN), handler); // samo bibliotekar
```

U handleru je `req.user = { id, role, email }`.

## Istorija aktivnosti

```js
import { logActivity } from '../audit/audit.service.js';
await logActivity(req.user.id, 'LOAN_ISSUED', 'Loan', loan.id, { copyId: loan.copyId });
```

Nazivi akcija: `ENTITET_GLAGOL` u prošlom vremenu, velikim slovima (`BOOK_CREATED`, `LOAN_RETURNED`, `RESERVATION_EXPIRED`). Svoje nazive dodajte u `ACTION_LABELS` u `frontend/src/features/audit/AuditLogPage.jsx`.

## Rute modula korisnika (Osoba 1)

| Metoda | Ruta | Uloga | Opis |
|---|---|---|---|
| POST | `/api/auth/register` | gost | registracija (uvek Član) |
| POST | `/api/auth/login` | gost | prijava, postavlja kolačić |
| POST | `/api/auth/logout` | prijavljen | odjava |
| GET | `/api/auth/me` | prijavljen | trenutni korisnik |
| GET | `/api/users` | admin, moderator | lista (`role`, `isActive`, `search`, `page`) |
| GET | `/api/users/:id` | admin, moderator | jedan korisnik |
| PATCH | `/api/users/:id/status` | admin, moderator | `{ "isActive": false }` |
| PATCH | `/api/users/:id/role` | admin | `{ "role": "LIBRARIAN" }` |
| GET | `/api/audit-log` | admin, moderator | istorija (`action`, `userId`, `from`, `to`, `page`) |
| GET | `/api/audit-log/actions` | admin, moderator | lista vrsta akcija za filter |


## Rute modula kataloga

Čitanje kataloga je javno (i za goste). Sve izmene traže prijavu i ulogu bibliotekara (`requireAuth`, `requireRole(ROLES.LIBRARIAN)`).

| Metoda | Ruta | Uloga | Opis |
|---|---|---|---|
| GET | `/api/books` | svi | lista naslova (`search`, `authorId`, `genreId`, `available`, `sort=title\|newest`, `page`, `pageSize`) |
| GET | `/api/books/:id` | svi | detalji knjige sa primercima i brojem primeraka po statusu |
| GET | `/api/books/:id/availability` | svi | broj primeraka po statusu (`total`, `AVAILABLE`, `RESERVED`, `LOANED`, `UNAVAILABLE`) i `isAvailable` |
| GET | `/api/books/isbn/:isbn` | bibliotekar | podaci o knjizi sa Open Library, za popunjavanje forme |
| POST | `/api/books` | bibliotekar | nova knjiga; autori i žanrovi se šalju kao imena |
| PATCH | `/api/books/:id` | bibliotekar | izmena knjige |
| DELETE | `/api/books/:id` | bibliotekar | brisanje knjige bez primeraka i rezervacija |
| POST | `/api/books/:id/copies` | bibliotekar | novi primerak `{ "inventoryNumber": "INV-0009-1" }` |
| PATCH | `/api/copies/:id/status` | bibliotekar | `{ "status": "UNAVAILABLE" }` ili `AVAILABLE` (otpis i vraćanje u ponudu) |
| DELETE | `/api/copies/:id` | bibliotekar | brisanje primerka bez istorije pozajmica |
| GET | `/api/authors` | svi | šifarnik autora za filter |
| GET | `/api/genres` | svi | šifarnik žanrova za filter |

Primer tela za `POST /api/books`:

```json
{
  "title": "The Hobbit",
  "isbn": "9780547928227",
  "publishedYear": 2012,
  "language": "engleski",
  "authors": ["J.R.R. Tolkien"],
  "genres": ["Fantasy"]
}
```

Svaki element liste u `GET /api/books` ima `totalCopies`, `availableCopies` i `isAvailable`, pa katalog ne mora posebno da pita za dostupnost.

Greške modula:

| Status | Kod | Kada |
|---|---|---|
| 404 | `BOOK_NOT_FOUND`, `COPY_NOT_FOUND` | knjiga ili primerak ne postoji |
| 404 | `ISBN_NOT_FOUND` | Open Library ne poznaje ISBN |
| 409 | `ISBN_TAKEN`, `INVENTORY_NUMBER_TAKEN` | ISBN ili inventarski broj već postoji |
| 409 | `BOOK_HAS_COPIES`, `BOOK_HAS_RESERVATIONS` | knjiga ne može da se obriše |
| 409 | `COPY_IN_USE`, `COPY_HAS_HISTORY` | primerak je izdat, rezervisan ili ima istoriju pozajmica |
| 422 | `VALIDATION_ERROR` | npr. prazan naslov, ISBN bez 10 ili 13 cifara |
| 502 | `OPEN_LIBRARY_UNAVAILABLE` | Open Library ne odgovara (posle 8 sekundi) |

Akcije u istoriji aktivnosti: `BOOK_CREATED`, `BOOK_UPDATED`, `BOOK_DELETED`, `COPY_CREATED`, `COPY_STATUS_CHANGED`, `COPY_DELETED`.

Detaljan opis modula, model podataka i obrazloženje za Open Library su u dokumentu [Katalog i inventar](11-katalog-i-inventar.md).

## Rute modula analitike i preporuka (Osoba 4)

| Metoda | Ruta | Uloga | Opis |
|---|---|---|---|
| GET | `/api/analytics` | admin, bibliotekar | zbirna statistika biblioteke i podaci za grafikone |
| GET | `/api/recommendations` | član | do šest preporučenih knjiga na osnovu istorije pozajmica |

### Analitika

Ruta `GET /api/analytics` vraća objekat sa sledećim poljima:

- `statistics` — ukupan broj pozajmica, aktivnih članova, rezervacija i naslova knjiga.
- `monthlyActivity` — broj pozajmica i rezervacija u poslednjih šest kalendarskih meseci.
- `popularGenres` — žanrovi prema broju pozajmica.
- `popularBooks` — do pet najpozajmljivanijih knjiga.
- `activeUsers` — do pet članova sa najvećim brojem pozajmica.

### Preporuke

Ruta `GET /api/recommendations` koristi identitet prijavljenog člana (`req.user.id`) za analizu njegove istorije pozajmica.

Odgovor sadrži:

- `personalized` — informaciju o tome da li postoje personalizovane preporuke.
- `recommendations` — listu do šest preporučenih knjiga, sa podacima o autorima, žanrovima, dostupnosti primeraka, bodovima i razlozima preporučivanja.

Članovima bez istorije pozajmica preporučuju se popularni i noviji naslovi iz kataloga.

Obe rute koriste `requireAuth` i `requireRole`. Paginacija nije potrebna jer analitika vraća zbirne podatke, a broj preporuka je ograničen.

## Interni interfejs email notifikacija (Osoba 4)

Modul notifikacija nema zasebnu javnu API rutu. Modul pozajmica i rezervacija koristi internu funkciju:

```js
import { sendEmail } from '../notifications/notifications.service.js';

await sendEmail(to, subject, html);
```

Email servis podržava dva režima rada:

- `mock` — testiranje bez stvarnog slanja emailova.
- `brevo` — slanje emailova preko Brevo API-ja.

Notifikacije se šalju prilikom ulaska u red čekanja, dostupnosti rezervisanog naslova, približavanja roka za vraćanje i kašnjenja sa vraćanjem knjige.

Greška pri slanju emaila ne poništava uspešno izvršenu poslovnu operaciju pozajmice ili rezervacije.

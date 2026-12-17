# Katalog i inventar

Modul vodi evidenciju o svim naslovima u biblioteci i o svakom fizičkom primerku: koji naslovi postoje, koliko primeraka ima svaki, u kom je stanju svaki primerak (dostupan, rezervisan, izdat, nedostupan) i da li za naslov trenutno postoji slobodan primerak. Na ovaj modul se oslanjaju pozajmice i red čekanja, kao i preporuke i analitika.

## 1. Funkcionalni zahtevi

| Oznaka | Zahtev | Ko |
|---|---|---|
| FZ-2.1 | Pregled kataloga svih naslova sa koricom, autorima, godinom, žanrovima i brojem slobodnih primeraka | svi, i gost |
| FZ-2.2 | Pretraga po naslovu, autoru ili ISBN-u, filteri po autoru, žanru i „samo dostupne“, redosled po naslovu ili najnovije | svi |
| FZ-2.3 | Detalji knjige: opis, podaci o izdanju, spisak primeraka i broj primeraka po statusu | svi |
| FZ-2.4 | Dodavanje nove knjige sa autorima i žanrovima | bibliotekar |
| FZ-2.5 | Automatsko popunjavanje podataka o knjizi unosom ISBN-a (Open Library) | bibliotekar |
| FZ-2.6 | Izmena i brisanje knjige | bibliotekar |
| FZ-2.7 | Dodavanje i brisanje primerka sa jedinstvenim inventarskim brojem | bibliotekar |
| FZ-2.8 | Otpis primerka (oštećen ili izgubljen) i vraćanje u upotrebu | bibliotekar |
| FZ-2.9 | Beleženje svih izmena kataloga u istoriji aktivnosti | sistem |

Pravila koja važe u celom modulu:

- Katalog čitaju svi, ali menja ga **samo bibliotekar**. Uloga se proverava na backendu (`requireRole(ROLES.LIBRARIAN)`), a ne samo skrivanjem dugmadi.
- ISBN i inventarski broj su jedinstveni. Pokušaj unosa duplikata vraća grešku 409 sa jasnom porukom.
- Primerak koji je izdat ili rezervisan ne može ručno da se otpiše ni obriše, jer njegovim statusom upravlja modul pozajmica.
- Knjiga koja ima primerke ili rezervacije ne može da se obriše, da se ne bi izgubila istorija pozajmica i reda čekanja.

## 2. Use case dijagram

![Use case dijagram kataloga](dijagrami/use-case-katalog.png)

## 3. Opis slučajeva korišćenja

### UC-2.1 Pretraga kataloga

- **Akteri:** gost, član, bibliotekar, moderator, administrator.
- **Kratak opis:** korisnik pronalazi knjigu i vidi da li ima slobodan primerak.
- **Preduslovi:** nema, katalog je javan.
- **Glavni tok:**
  1. Korisnik otvori Katalog.
  2. Sistem prikazuje naslove po 12 na strani, sa brojem slobodnih primeraka za svaki.
  3. Korisnik unese deo naslova, ime autora ili ISBN, izabere autora ili žanr, ili uključi „Samo dostupne“.
  4. Sistem posle kratke pauze u kucanju vraća filtrirane rezultate.
- **Alternativni tokovi:**
  - 4a. Nijedna knjiga ne odgovara filterima: sistem prikazuje praznu listu sa porukom, a korisnik dugmetom „Poništi filtere“ vraća ceo katalog.
- **Postuslovi:** korisnik vidi listu naslova koji odgovaraju kriterijumima.

### UC-2.2 Pregled detalja knjige i dostupnosti

- **Akteri:** svi korisnici.
- **Kratak opis:** korisnik otvara knjigu i vidi sve podatke i stanje svakog primerka.
- **Preduslovi:** knjiga postoji u katalogu.
- **Glavni tok:**
  1. Korisnik izabere knjigu u katalogu.
  2. Sistem prikazuje koricu, autore, žanrove, godinu i jezik, a ISBN i opis ako su uneti.
  3. Sistem prikazuje broj primeraka po statusu i tabelu primeraka sa inventarskim brojem i statusom.
- **Alternativni tokovi:**
  - 1a. Knjiga ne postoji (obrisana ili pogrešna adresa): backend vraća 404 `BOOK_NOT_FOUND`, a ekran prikazuje poruku da knjiga ne postoji.
- **Postuslovi:** korisnik zna da li može odmah da pozajmi knjigu ili treba da stane u red čekanja.

### UC-2.3 Dodavanje knjige preko ISBN-a

- **Akter:** bibliotekar.
- **Kratak opis:** bibliotekar unosi novu knjigu, a sistem sam popunjava podatke sa Open Library.
- **Preduslovi:** bibliotekar je prijavljen.
- **Glavni tok:**
  1. Bibliotekar u katalogu izabere „Nova knjiga“.
  2. Unese ISBN i izabere „Preuzmi podatke“.
  3. Sistem šalje upit Open Library servisu i popunjava naslov, autore, godinu, žanrove, link do korice i opis ako postoji. Popunjava samo polja koja su prazna, da ne obriše ono što je bibliotekar već uneo.
  4. Bibliotekar proveri i po potrebi ispravi podatke, pa izabere „Dodaj knjigu“.
  5. Sistem pravi knjigu, povezuje postojeće autore i žanrove ili pravi nove, beleži `BOOK_CREATED` u istoriji aktivnosti i otvara detalje knjige.
- **Alternativni tokovi:**
  - 2a. ISBN nema 10 ili 13 cifara: sistem vraća 422 i greška se prikazuje uz polje ISBN.
  - 3a. ISBN nije pronađen na Open Library (404 `ISBN_NOT_FOUND`): sistem prikazuje poruku, a bibliotekar podatke unosi ručno.
  - 3b. Open Library nije dostupna ili ne odgovori za 8 sekundi (502 `OPEN_LIBRARY_UNAVAILABLE`): sistem prikazuje poruku, a ručni unos i dalje radi.
  - 5a. Knjiga sa istim ISBN-om već postoji: sistem vraća 409 `ISBN_TAKEN` i ne pravi duplikat.
  - 5b. Neispravni podaci (prazan naslov, godina u budućnosti): sistem vraća 422 i greške se prikazuju uz polja.
- **Postuslovi:** knjiga je u katalogu, još bez primeraka.

### UC-2.4 Izmena i brisanje knjige

- **Akter:** bibliotekar.
- **Preduslovi:** bibliotekar je prijavljen, knjiga postoji.
- **Glavni tok (izmena):**
  1. Bibliotekar na detaljima izabere „Izmeni“.
  2. Promeni podatke i sačuva.
  3. Sistem ažurira knjigu, zamenjuje listu autora i žanrova i beleži `BOOK_UPDATED`.
- **Glavni tok (brisanje):**
  1. Bibliotekar izabere „Obriši knjigu“ i potvrdi u prozoru za potvrdu.
  2. Sistem briše knjigu i beleži `BOOK_DELETED`.
- **Alternativni tokovi:**
  - 2a. Knjiga ima primerke: sistem odbija brisanje (409 `BOOK_HAS_COPIES`) uz poruku da se prvo obrišu ili otpišu primerci.
  - 2b. Za knjigu postoje rezervacije, i one iz ranije: sistem odbija brisanje (409 `BOOK_HAS_RESERVATIONS`).
- **Postuslovi:** podaci su ažurirani ili je knjiga uklonjena.

### UC-2.5 Dodavanje i brisanje primerka

- **Akter:** bibliotekar.
- **Preduslovi:** knjiga postoji.
- **Glavni tok:**
  1. Bibliotekar na detaljima knjige unese inventarski broj novog primerka.
  2. Sistem pravi primerak sa statusom `AVAILABLE` i beleži `COPY_CREATED`.
  3. Broj slobodnih primeraka u katalogu se odmah povećava.
- **Alternativni tokovi:**
  - 2a. Inventarski broj već postoji: sistem vraća 409 `INVENTORY_NUMBER_TAKEN`.
  - Brisanje: primerak koji je izdat ili rezervisan (409 `COPY_IN_USE`) ili ima istoriju pozajmica (409 `COPY_HAS_HISTORY`) ne može se obrisati. Takav primerak se otpisuje (UC-2.6), da istorija ostane sačuvana.
- **Postuslovi:** primerak je dodat u inventar ili uklonjen iz njega.

### UC-2.6 Otpis primerka i vraćanje u upotrebu

- **Akter:** bibliotekar.
- **Preduslovi:** primerak je dostupan ili već otpisan.
- **Glavni tok:**
  1. Bibliotekar u tabeli primeraka izabere „Označi nedostupnim“ za oštećen ili izgubljen primerak.
  2. Sistem menja status u `UNAVAILABLE` i beleži `COPY_STATUS_CHANGED` sa starim i novim statusom.
  3. Kada se primerak popravi, bibliotekar izabere „Vrati u ponudu“ i status se vraća u `AVAILABLE`.
- **Alternativni tokovi:**
  - 1a. Primerak je izdat ili rezervisan: dugme se ne prikazuje, a backend svejedno odbija ručnu promenu (409 `COPY_IN_USE`), jer tim statusima upravlja modul pozajmica.
- **Postuslovi:** otpisani primerak se ne računa u slobodne i ne može se izdati.

## 4. Dijagram sekvence: dodavanje knjige preko ISBN-a

![Dijagram sekvence: dodavanje knjige preko ISBN-a](dijagrami/sekvenca-dodavanje-knjige-isbn.png)

```mermaid
sequenceDiagram
    actor B as Bibliotekar
    participant UI as React (BookFormPage)
    participant API as Catalog API
    participant OL as Open Library
    participant DB as PostgreSQL (Prisma)
    participant A as Istorija aktivnosti

    B->>UI: Unese ISBN, „Preuzmi podatke“
    UI->>API: GET /api/books/isbn/9780547928227
    API->>API: requireAuth, requireRole(LIBRARIAN), provera ISBN-a
    API->>OL: GET /api/books?bibkeys=ISBN:...&jscmd=data
    alt Knjiga pronađena
        OL-->>API: naslov, autori, godina, teme, korica
        API-->>UI: 200 { title, authors, publishedYear, genres, coverUrl }
        UI-->>B: Popuni prazna polja forme
    else Nije pronađena ili servis ne odgovara
        API-->>UI: 404 ISBN_NOT_FOUND / 502 OPEN_LIBRARY_UNAVAILABLE
        UI-->>B: Poruka, unos ručno
    end
    B->>UI: Proveri podatke, „Dodaj knjigu“
    UI->>API: POST /api/books { title, isbn, authors[], genres[], ... }
    API->>DB: create Book + connectOrCreate Author/Genre
    alt ISBN već postoji
        DB-->>API: P2002 (unique)
        API-->>UI: 409 ISBN_TAKEN
    else Sačuvano
        DB-->>API: nova knjiga
        API->>A: logActivity(BOOK_CREATED)
        API-->>UI: 201 knjiga
        UI-->>B: Otvori detalje knjige
    end
```

## 5. Model podataka

![Dijagram klasa kataloga](dijagrami/model-podataka-katalog.png)

| Entitet | Atributi | Ograničenja |
|---|---|---|
| `Book` (naslov) | `id`, `title`, `isbn`, `description`, `publishedYear`, `language`, `coverUrl`, `createdAt`, `updatedAt` | `id` PK, `isbn` jedinstven i opcion, `title` obavezan |
| `Copy` (primerak) | `id`, `inventoryNumber`, `status`, `bookId`, `createdAt`, `updatedAt` | `inventoryNumber` jedinstven, `bookId` FK sa `onDelete: Restrict`, indeks `(bookId, status)` |
| `Author` | `id`, `name` | `name` jedinstven |
| `Genre` | `id`, `name` | `name` jedinstven |
| `CopyStatus` (enum) | `AVAILABLE`, `RESERVED`, `LOANED`, `UNAVAILABLE` | podrazumevano `AVAILABLE` |
| `Loan` (pozajmica) | `id`, `memberId`, `copyId`, `issuedAt`, `dueAt`, `returnedAt`, `status` | `memberId` i `copyId` FK sa `Restrict`, indeksi `(copyId, status)` i `(memberId, status)` |
| `Reservation` (mesto u redu čekanja) | `id`, `memberId`, `bookId`, `offeredCopyId`, `status`, `createdAt`, `offeredAt`, `expiresAt` | `memberId` i `bookId` FK sa `Restrict`, `offeredCopyId` FK sa `SetNull`, indeksi `(bookId, status, createdAt)` i `(memberId, status)` |
| `LoanStatus` (enum) | `ACTIVE`, `RETURNED` | podrazumevano `ACTIVE` |
| `ReservationStatus` (enum) | `WAITING`, `OFFERED`, `ACCEPTED`, `FULFILLED`, `EXPIRED`, `CANCELLED` | podrazumevano `WAITING` |
| `User` (član) | `id`, `firstName`, `lastName`, `email`, `role`, `isActive` (+ `passwordHash`, `createdAt`, `updatedAt`) | `email` jedinstven |

Veze:

- `Book` 1 : N `Copy`. Jedan naslov ima više fizičkih primeraka. Brisanje knjige je zabranjeno dok ima primerke (`Restrict`).
- `Book` N : N `Author` i `Book` N : N `Genre`. Prisma za njih pravi spojne tabele `_AuthorToBook` i `_BookToGenre`.
- `Copy` 1 : N `Loan`. Pozajmica je vezana za konkretan primerak. Brisanje primerka koji ima pozajmice je zabranjeno (`Restrict`), pa istorija ostaje.
- `Book` 1 : N `Reservation`. Član čeka naslov, a ne određeni primerak, jer mu odgovara bilo koji slobodan.
- `Copy` 0..1 : N `Reservation` preko `offeredCopyId`. Primerak koji je ponuđen prvom u redu; ako se primerak obriše, veza se postavlja na `null` (`SetNull`).
- `User` 1 : N `Loan` i `User` 1 : N `Reservation`. Svaka pozajmica i svako mesto u redu pripadaju jednom članu.

Indeks `(bookId, status)` ubrzava najčešći upit u katalogu: „koliko primeraka ovog naslova je dostupno“.

### Stanja primerka

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE: bibliotekar doda primerak
    AVAILABLE --> LOANED: izdavanje
    LOANED --> AVAILABLE: vraćanje, red je prazan
    LOANED --> RESERVED: vraćanje, ponuda prvom u redu
    RESERVED --> LOANED: izdavanje članu koji je prihvatio ponudu
    RESERVED --> RESERVED: ponuda odbijena ili istekla, nudi se sledećem u redu
    RESERVED --> AVAILABLE: ponuda odbijena ili istekla, red je prazan
    AVAILABLE --> UNAVAILABLE: otpis (bibliotekar)
    UNAVAILABLE --> AVAILABLE: vraćanje u upotrebu
```

Bibliotekar ručno menja samo `AVAILABLE` ↔ `UNAVAILABLE`. Prelazi ka `LOANED` i `RESERVED` dešavaju se samo pri izdavanju, vraćanju i odluci o ponudi, uvek u istoj transakciji sa pozajmicom ili rezervacijom, pa stanje primerka i pozajmice ne mogu da se razilaze.

## 6. Eksterni API: Open Library

**Šta je:** [Open Library](https://openlibrary.org/developers/api) je otvoreni katalog knjiga koji održava neprofitni Internet Archive. Ima podatke o milionima izdanja i besplatan REST API bez ključa.

**Zašto baš on:**

- **Rešava pravi problem bibliotekara.** Ručni unos knjige je spor i sklon greškama (pogrešno napisan autor, pogrešna godina). Sa ISBN-om sa poleđine knjige polja se popune za sekundu, a bibliotekar samo proverava.
- **Daje korice.** Katalog izgleda kao pravi katalog, a ne kao tabela sa naslovima.
- **Besplatan je i bez ključa.** Nema registracije, tajnih ključeva u `.env` ni ograničenja koja bi zakomplikovala odbranu.
- **Podaci su otvoreni.** Open Library podatke daje pod otvorenom licencom, pa smemo da ih čuvamo u svojoj bazi.
- Razmatran je i Google Books API. Za ozbiljniju upotrebu traži API ključ i ima dnevno ograničenje broja upita, a za naš slučaj (popunjavanje po ISBN-u i korica) Open Library je dovoljan i jednostavniji.

**Kako ga koristimo:**

- Poziva ga isključivo backend (`catalog.service.js`, funkcija `lookupIsbn`), nikad frontend direktno. Tako ruta ostaje zaštićena ulogom bibliotekara, a odgovor se prevodi u oblik koji koristi naša forma.
- Upit: `GET https://openlibrary.org/api/books?bibkeys=ISBN:{isbn}&format=json&jscmd=data`.
- Od odgovora uzimamo: `title` → naslov, `authors[].name` → autori, godinu iz `publish_date` → godina izdanja, prve tri teme iz `subjects` → žanrovi, `cover.medium` → link do korice, `notes` → opis.
- Zahtev ima vremensko ograničenje od 8 sekundi (`AbortSignal.timeout`). Ako Open Library ne odgovori ili ne nađe ISBN, vraćamo 502 ili 404 sa porukom, a ručni unos radi kao i pre.
- ISBN se pre slanja čisti od crtica i proverava da ima 10 ili 13 cifara, da se servis ne bi zvao sa besmislenim vrednostima.
- Za test knjige u `seed.js` korice se uzimaju sa `covers.openlibrary.org`, po ID-ju korice.

## 7. API rute

Rute su opisane u [API ugovoru](04-api-ugovor.md#rute-modula-kataloga).

## 8. Prikaz delova koda

### Zaštita ruta po ulogama (`catalog.routes.js`)

Čitanje kataloga je javno, a svaka izmena prolazi kroz proveru prijave i uloge bibliotekara. Ulazni podaci se proveravaju `zod` šemom pre nego što stignu do servisa.

```js
const librarianOnly = [requireAuth, requireRole(ROLES.LIBRARIAN)];

router.get('/books', validate({ query: listQuery }), async (req, res) => {
  res.json(await catalog.listBooks(req.valid.query));
});

router.post('/books', ...librarianOnly, validate({ body: bookBody }), async (req, res) => {
  const book = await catalog.createBook(req.valid.body);
  await logActivity(req.user.id, CATALOG_ACTIONS.BOOK_CREATED, 'Book', book.id, { title: book.title });
  res.status(201).json(book);
});
```

### Broj slobodnih primeraka bez N+1 upita (`catalog.service.js`)

Za stranu od 12 knjiga sistem ne pravi 12 posebnih upita za primerke, nego jedan `groupBy` koji vrati broj primeraka po knjizi i statusu.

```js
async function countCopiesByStatus(bookIds) {
  const rows = await prisma.copy.groupBy({
    by: ['bookId', 'status'],
    where: { bookId: { in: bookIds } },
    _count: { _all: true },
  });
  // ...pretvara redove u { [bookId]: { total: 3, AVAILABLE: 2, LOANED: 1, ... } }
}
```

### Autori i žanrovi po imenu (`connectOrCreate`)

Bibliotekar autore unosi kao tekst. Ako autor već postoji, knjiga se poveže sa njim; ako ne postoji, napravi se. Tako nema duplih autora.

```js
function connectByName(names) {
  return names.map((name) => ({ where: { name }, create: { name } }));
}

await prisma.book.create({
  data: {
    ...data,
    authors: { connectOrCreate: connectByName(authors) },
    genres: { connectOrCreate: connectByName(genres) },
  },
});
```

### Greške baze kao jasne poruke

Prisma greška `P2002` (narušena jedinstvenost) postaje 409 „Knjiga sa ovim ISBN-om već postoji“, a `P2003` (strani ključ) postaje 409 sa objašnjenjem zašto brisanje nije moguće. Korisnik nikad ne vidi 500 zbog očekivane situacije.

### Reusable komponenta `BookCard`

Kartica knjige se koristi na dva mesta: u katalogu i u preporukama. Prima knjigu, a opciono drugačiji link i dodatna dugmad.

```jsx
<BookCard book={book} />                          // katalog: cela kartica vodi na detalje
<BookCard book={book} to={null} footer={...} />   // bez linka, sa sopstvenim dugmićima
```

## 9. Ekrani

Screenshotovi i opisi ekrana su u dokumentu [Ekrani](07-ekrani.md#katalog-i-inventar).

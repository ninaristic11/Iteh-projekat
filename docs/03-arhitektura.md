# Arhitektura

Autor: Osoba 1

## Pregled

Klijent-server aplikacija u tri sloja:

1. **Klijent**: React SPA (Vite). Prikazuje ekrane po ulogama i šalje REST zahteve na `/api`.
2. **Server**: Express REST API podeljen po modulima. Svaki modul ima sloj ruta (validacija i provera uloge) i servisni sloj (poslovna logika i pristup bazi).
3. **Podaci**: PostgreSQL, pristup preko Prisma ORM-a.

Spoljni sistemi: Open Library / Google Books API (podaci i korice po ISBN-u) i email servis (SendGrid, Brevo ili Mailgun). Zakazani job (node-cron) u okviru servera obrađuje red čekanja i podsetnike za rok.

## Dijagram komponenti

![Dijagram komponenti](dijagrami/dijagram-komponenti.png)

Izvorni fajl: [`dijagrami/dijagram-komponenti.svg`](dijagrami/dijagram-komponenti.svg). Ista struktura u Mermaid-u:

```mermaid
flowchart LR
  subgraph Klijent["Klijent (browser)"]
    UI["React SPA<br/>features/* ekrani"]
    AC["AuthContext<br/>ProtectedRoute"]
    HC["api/client.js"]
    UI --> AC
    UI --> HC
  end

  subgraph Server["Server (Node.js + Express)"]
    MW["Middleware<br/>requireAuth · requireRole<br/>validate · errorHandler"]
    AUTH["Auth i korisnici<br/>(Osoba 1)"]
    AUDIT["Istorija aktivnosti<br/>logActivity (Osoba 1)"]
    CAT["Katalog i inventar<br/>(Osoba 2)"]
    LOAN["Pozajmice i rezervacije<br/>(Osoba 3)"]
    JOB["Zakazani job<br/>red čekanja, podsetnici"]
    NOTIF["Notifikacije<br/>(Osoba 4)"]
    REC["Preporuke i analitika<br/>(Osoba 4)"]
    ORM["Prisma ORM"]
  end

  DB[("PostgreSQL")]
  OL["Open Library /<br/>Google Books API"]
  MAIL["Email servis<br/>(Brevo / SendGrid)"]

  HC -- "REST/JSON, JWT kolačić" --> MW
  MW --> AUTH & CAT & LOAN & REC
  AUTH --> AUDIT
  CAT --> AUDIT
  LOAN --> AUDIT
  LOAN --> NOTIF
  JOB --> LOAN
  JOB --> NOTIF
  CAT --> OL
  NOTIF --> MAIL
  AUTH & AUDIT & CAT & LOAN & REC --> ORM
  ORM --> DB
```

## Komponente i interfejsi

| Komponenta | Odgovornost | Interfejs koji nudi |
|---|---|---|
| React SPA | prikaz, navigacija po ulogama | — |
| `api/client.js` | HTTP pozivi, jedinstvena obrada grešaka | `api.get/post/patch/put/delete` |
| Middleware | autentifikacija, autorizacija, validacija, greške | `requireAuth`, `requireRole`, `validate` |
| Auth i korisnici | registracija, prijava, odjava, upravljanje nalozima | `/api/auth/*`, `/api/users/*` |
| Istorija aktivnosti | beleženje i pregled akcija | `logActivity()` (interno), `/api/audit-log` |
| Katalog i inventar | naslovi, primerci, autori, žanrovi, pretraga | `/api/books/*`, `/api/copies/*` |
| Pozajmice i rezervacije | izdavanje, vraćanje, rokovi, penali, red čekanja | `/api/loans/*`, `/api/reservations/*` |
| Notifikacije | slanje emailova | `sendEmail()` (interno) |
| Preporuke i analitika | preporuke, statistika za dashboard | `/api/recommendations`, `/api/analytics/*` |

## Tok autentifikacije

1. Korisnik šalje `POST /api/auth/login` sa emailom i lozinkom.
2. Server proverava bcrypt heš i da li je nalog aktivan, potpisuje JWT (`sub` = id korisnika) i vraća ga u `httpOnly` kolačiću.
3. Browser automatski šalje kolačić uz svaki sledeći zahtev.
4. `requireAuth` proverava potpis i rok tokena, učitava korisnika iz baze i proverava da je aktivan. Zato deaktivacija i promena uloge važe odmah.
5. `requireRole` upoređuje ulogu sa dozvoljenim ulogama rute.
6. Odjava briše kolačić.

## Tehnološke odluke

| Odluka | Razlog |
|---|---|
| REST umesto GraphQL | jednostavno, lako se dokumentuje tabelom „zahtev – ruta – ekran“ |
| PostgreSQL | relacioni podaci (korisnik–pozajmica–primerak), transakcije, JSON kolona za detalje u istoriji |
| Prisma | šema na jednom mestu, migracije u git-u, tipizovani upiti |
| JWT u kolačiću umesto sesije na serveru | server ne čuva stanje sesije, a kolačić je zaštićen od XSS-a |
| Modularna struktura | četiri osobe rade paralelno bez konflikata |

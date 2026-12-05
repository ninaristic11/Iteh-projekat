# Nefunkcionalni zahtevi

Autor: Osoba 1

## Bezbednost

| Oznaka | Zahtev | Kako je ispunjen |
|---|---|---|
| NFZ-B1 | Lozinke se ne čuvaju u čitljivom obliku. | bcrypt heš sa 10 rundi (`auth.service.js`). |
| NFZ-B2 | Sesija traje ograničeno. | JWT sa rokom od 8 sati (`JWT_EXPIRES_IN`). |
| NFZ-B3 | Token nije dostupan JavaScript-u u browseru. | Token je u `httpOnly`, `sameSite=lax` kolačiću, a u produkciji i `secure`. |
| NFZ-B4 | Kontrola pristupa se proverava na serveru. | `requireAuth` i `requireRole` na svakoj zaštićenoj ruti; frontend samo sakriva elemente. |
| NFZ-B5 | Prijava ne otkriva koji nalozi postoje. | Ista poruka za pogrešan email i pogrešnu lozinku. |
| NFZ-B6 | Ulazni podaci se proveravaju. | zod šeme na svakoj ruti; neispravni podaci vraćaju 422 sa opisom po polju. |
| NFZ-B7 | Lozinka je dovoljno jaka. | Najmanje 8 znakova, jedno veliko slovo i jedna cifra. |
| NFZ-B8 | Odgovori nikad ne sadrže heš lozinke. | `toPublicUser()` uklanja `passwordHash`. |
| NFZ-B9 | Tajni ključevi nisu u kodu. | `.env` (nije u git-u), primer u `.env.example`. |

## Sledljivost (auditabilnost)

| Oznaka | Zahtev |
|---|---|
| NFZ-A1 | Svaka važna akcija (prijava, promena statusa i uloge, pozajmica, vraćanje, izmena kataloga) beleži se sa vremenom, korisnikom, tipom akcije i objektom. |
| NFZ-A2 | Neuspeh upisa u istoriju ne sme da prekine glavnu akciju. |
| NFZ-A3 | Istoriju vide samo administrator i moderator; ne može se menjati ni brisati kroz aplikaciju. |

## Performanse

| Oznaka | Zahtev |
|---|---|
| NFZ-P1 | 95% API zahteva odgovara za manje od 500 ms pri do 50 istovremenih korisnika. |
| NFZ-P2 | Liste (korisnici, katalog, istorija) su paginirane, podrazumevano 20 a najviše 100 stavki po strani. |
| NFZ-P3 | Kolone po kojima se filtrira i sortira imaju indekse (npr. `AuditLog.userId`, `action`, `createdAt`; `User.email`). |
| NFZ-P4 | Poziv eksternih servisa (Open Library, email) ne blokira odgovor korisniku duže od 3 s. |

## Upotrebljivost i pristupačnost

| Oznaka | Zahtev |
|---|---|
| NFZ-U1 | Interfejs je na srpskom jeziku, a poruke o greškama su razumljive korisniku (bez tehničkih kodova). |
| NFZ-U2 | Svako polje forme ima labelu, a greška se prikazuje uz polje na koje se odnosi. |
| NFZ-U3 | Nepovratne akcije (deaktivacija naloga) traže potvrdu. |
| NFZ-U4 | Aplikacija se koristi i samo tastaturom (vidljiv fokus, modal se zatvara na Esc). |
| NFZ-U5 | Izgled radi na ekranima od 360 px naviše. |

## Održavanje i proširivost

| Oznaka | Zahtev |
|---|---|
| NFZ-O1 | Kod je podeljen po modulima (backend `modules/<modul>`, frontend `features/<modul>`), tako da izmena jednog modula ne zahteva izmene u drugom. |
| NFZ-O2 | Šema baze se menja isključivo kroz Prisma migracije koje su u repozitorijumu. |
| NFZ-O3 | Svi moduli koriste isti format greške, isti HTTP klijent i iste zajedničke komponente. |
| NFZ-O4 | Projekat se podiže prema README-u za manje od 10 minuta (Docker za bazu, seed sa test nalozima). |

## Pouzdanost

| Oznaka | Zahtev |
|---|---|
| NFZ-R1 | Neočekivana greška vraća 500 sa opštom porukom, a detalji se ispisuju samo u logu servera. |
| NFZ-R2 | Operacije koje menjaju više tabela (npr. pozajmica + status primerka) izvršavaju se u transakciji. |

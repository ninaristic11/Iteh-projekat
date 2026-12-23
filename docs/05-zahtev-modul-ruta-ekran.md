# Tabela „zahtev – modul – API ruta – UI ekran“

Svaka osoba dodaje svoje redove.

| Zahtev | Modul | API ruta | UI ekran | Screenshot |
|---|---|---|---|---|
| FZ-1.1 Registracija novog člana | Korisnici | `POST /api/auth/register` | Registracija (`/register`) | [slika](screenshots/02-registracija-validacija.png) |
| FZ-1.2 Prijava | Korisnici | `POST /api/auth/login` | Prijava (`/login`) | [slika](screenshots/01-prijava.png) |
| FZ-1.3 Odjava | Korisnici | `POST /api/auth/logout` | Meni → Odjava | [slika](screenshots/06-pocetna-admin.png) |
| FZ-1.4 Pregled svog profila | Korisnici | `GET /api/auth/me` | Profil (`/profile`) | [slika](screenshots/04-profil-clan.png) |
| FZ-1.5 Kontrola pristupa po ulogama | Korisnici | svaka zaštićena ruta (`requireRole`) | stranica 403, meni po ulogama | [slika](screenshots/05-zabranjen-pristup-403.png) |
| FZ-1.6 Pregled i pretraga korisnika | Korisnici | `GET /api/users` | Članovi (`/members`) | [slika](screenshots/07-clanovi-admin.png) |
| FZ-1.7 Aktiviranje / deaktiviranje člana | Korisnici | `PATCH /api/users/:id/status` | Članovi → Deaktiviraj / Aktiviraj | [slika](screenshots/08-deaktivacija-potvrda.png) |
| FZ-1.8 Dodela uloge | Korisnici | `PATCH /api/users/:id/role` | Članovi → izbor uloge (samo admin) | [slika](screenshots/07-clanovi-admin.png) |
| FZ-1.9 Pregled istorije aktivnosti | Korisnici | `GET /api/audit-log` | Istorija aktivnosti (`/audit-log`) | [slika](screenshots/09-istorija-aktivnosti.png) |
| FZ-2.1 Pregled kataloga sa dostupnošću | Katalog | `GET /api/books` | Katalog (`/catalog`), reusable `BookCard` | [slika](screenshots/19-katalog.png) |
| FZ-2.2 Pretraga i filteri (naslov, autor, ISBN, žanr, samo dostupne) | Katalog | `GET /api/books?search&authorId&genreId&available&sort`, `GET /api/authors`, `GET /api/genres` | Katalog → traka sa filterima | [slika](screenshots/20-katalog-pretraga-filteri.png) |
| FZ-2.3 Detalji knjige i primerci po statusu | Katalog | `GET /api/books/:id`, `GET /api/books/:id/availability` | Detalji knjige (`/catalog/:id`) | [slika](screenshots/21-detalji-knjige-bibliotekar.png) |
| FZ-2.4 Dodavanje knjige | Katalog | `POST /api/books` | Nova knjiga (`/catalog/new`, samo bibliotekar) | [slika](screenshots/22-nova-knjiga-isbn.png) |
| FZ-2.5 Popunjavanje podataka preko ISBN-a (Open Library) | Katalog | `GET /api/books/isbn/:isbn` | Nova knjiga → „Preuzmi podatke“ | [slika](screenshots/22-nova-knjiga-isbn.png) |
| FZ-2.6 Izmena i brisanje knjige | Katalog | `PATCH /api/books/:id`, `DELETE /api/books/:id` | Izmena knjige (`/catalog/:id/edit`), Detalji → Obriši knjigu | [slika](screenshots/21-detalji-knjige-bibliotekar.png) |
| FZ-2.7 Dodavanje i brisanje primerka | Inventar | `POST /api/books/:id/copies`, `DELETE /api/copies/:id` | Detalji knjige → Primerci | [slika](screenshots/21-detalji-knjige-bibliotekar.png) |
| FZ-2.8 Otpis primerka i vraćanje u ponudu | Inventar | `PATCH /api/copies/:id/status` | Detalji knjige → Označi nedostupnim / Vrati u ponudu | [slika](screenshots/23-otpis-primerka.png) |
| FZ-2.9 Beleženje izmena kataloga | Katalog + Istorija aktivnosti | `logActivity` u svakoj ruti izmene, `GET /api/audit-log` | Istorija aktivnosti (`/audit-log`) | [slika](screenshots/24-istorija-aktivnosti-katalog.png) |
| FZ-3.1 | Pozajmice | `GET /api/loans/members`, `POST /api/loans` | Pozajmice bibliotekara: pretraga člana i izdavanje primerka (`/loans`) | [slika](screenshots/10-pozajmice-bibliotekar-i-penal.png) |
| FZ-3.2 | Pozajmice | `GET /api/loans`, `GET /api/loans/mine` | Evidencija bibliotekara / istorija člana, rok i obračun penala | [slika](screenshots/10-pozajmice-bibliotekar-i-penal.png) |
| FZ-3.3 | Pozajmice | `POST /api/loans/:id/return` | Evidentiranje vraćanja; primerak se nudi sledećem članu | [slika](screenshots/10-pozajmice-bibliotekar-i-penal.png) |
| FZ-3.4 | Red čekanja | `POST /api/reservations`, `GET /api/reservations/mine`, `PATCH /api/reservations/:id/decision`, `DELETE /api/reservations/:id` | Član ulazi u red, prihvata/odbija ponudu ili izlazi iz reda | [slika](screenshots/11-red-cekanja-clan.png) |
| FZ-3.5 | Istek ponude | zakazani posao `node-cron` | Po isteku 24 sata ponuda se prosleđuje sledećem članu u redu | — |
| | Pozajmice (Osoba 3) | | | |

| FZ-4.1 Slanje potvrde ulaska u red čekanja | Notifikacije | `POST /api/reservations` | Email potvrda ulaska u red čekanja | [slika](screenshots/15-email-potvrda-reda-cekanja.png) |
| FZ-4.2 Obaveštavanje o dostupnosti knjige | Notifikacije | `POST /api/loans/:id/return`, zakazani posao `node-cron` | Email obaveštenje o dostupnosti primerka i roku za prihvatanje ponude | [slika](screenshots/16-email-dostupnost-knjige.png) |
| FZ-4.3 Slanje podsetnika za vraćanje knjige | Notifikacije | zakazani posao `node-cron` | Email podsetnik o približavanju roka za vraćanje | [slika](screenshots/17-email-podsetnik.png) |
| FZ-4.4 Obaveštavanje o kašnjenju | Notifikacije | zakazani posao `node-cron` | Email obaveštenje o prekoračenju roka za vraćanje | [slika](screenshots/18-email-kasnjenje.png) |
| FZ-4.5 Pregled ključnih pokazatelja biblioteke | Analitika | `GET /api/analytics` | Dashboard (`/dashboard`) — StatCard komponente | [slika](screenshots/12-analiticki-dashboard.png) |
| FZ-4.6 Pregled mesečne aktivnosti pozajmica i rezervacija | Analitika | `GET /api/analytics` | Dashboard — grafikon aktivnosti u poslednjih šest meseci | [slika](screenshots/12-analiticki-dashboard.png) |
| FZ-4.7 Pregled najpopularnijih žanrova | Analitika | `GET /api/analytics` | Dashboard — kružni grafikon žanrova | [slika](screenshots/12-analiticki-dashboard.png) |
| FZ-4.8 Pregled najpopularnijih knjiga | Analitika | `GET /api/analytics` | Dashboard — grafikon najpozajmljivanijih knjiga | [slika](screenshots/12-analiticki-dashboard.png) |
| FZ-4.9 Pregled najaktivnijih članova | Analitika | `GET /api/analytics` | Dashboard — grafikon članova prema broju pozajmica | [slika](screenshots/12-analiticki-dashboard.png) |
| FZ-4.10 Personalizovane preporuke knjiga | Preporuke | `GET /api/recommendations` | Preporuke za vas (`/recommendations`) — preporuke na osnovu istorije pozajmica | [slika](screenshots/13-personalizovane-preporuke.png) |
| FZ-4.11 Preporuke članovima bez istorije pozajmica | Preporuke | `GET /api/recommendations` | Preporuke za vas (`/recommendations`) — popularni i noviji naslovi | [slika](screenshots/14-preporuke-novi-clan.png) |

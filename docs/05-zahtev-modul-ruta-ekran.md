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
| | Katalog (Osoba 2) | | | |
| FZ-3.1 | Pozajmice | `GET /api/loans/members`, `POST /api/loans` | Pozajmice bibliotekara: pretraga člana i izdavanje primerka (`/loans`) | [slika](screenshots/10-pozajmice-bibliotekar-i-penal.png) |
| FZ-3.2 | Pozajmice | `GET /api/loans`, `GET /api/loans/mine` | Evidencija bibliotekara / istorija člana, rok i obračun penala | [slika](screenshots/10-pozajmice-bibliotekar-i-penal.png) |
| FZ-3.3 | Pozajmice | `POST /api/loans/:id/return` | Evidentiranje vraćanja; primerak se nudi sledećem članu | [slika](screenshots/10-pozajmice-bibliotekar-i-penal.png) |
| FZ-3.4 | Red čekanja | `POST /api/reservations`, `GET /api/reservations/mine`, `PATCH /api/reservations/:id/decision`, `DELETE /api/reservations/:id` | Član ulazi u red, prihvata/odbija ponudu ili izlazi iz reda | [slika](screenshots/11-red-cekanja-clan.png) |
| FZ-3.5 | Istek ponude | zakazani posao `node-cron` | Po isteku 24 sata ponuda se prosleđuje sledećem članu u redu | — |
| | Pozajmice (Osoba 3) | | | |
| | Notifikacije i analitika (Osoba 4) | | | |

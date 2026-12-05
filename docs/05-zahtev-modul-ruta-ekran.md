# Tabela „zahtev – modul – API ruta – UI ekran“

Svaka osoba dodaje svoje redove.

| Zahtev | Modul | API ruta | UI ekran |
|---|---|---|---|
| FZ-1.1 Registracija novog člana | Korisnici | `POST /api/auth/register` | Registracija (`/register`) |
| FZ-1.2 Prijava | Korisnici | `POST /api/auth/login` | Prijava (`/login`) |
| FZ-1.3 Odjava | Korisnici | `POST /api/auth/logout` | Meni → Odjava |
| FZ-1.4 Pregled svog profila | Korisnici | `GET /api/auth/me` | Profil (`/profile`) |
| FZ-1.5 Kontrola pristupa po ulogama | Korisnici | svaka zaštićena ruta (`requireRole`) | stranica 403, meni po ulogama |
| FZ-1.6 Pregled i pretraga korisnika | Korisnici | `GET /api/users` | Članovi (`/members`) |
| FZ-1.7 Aktiviranje / deaktiviranje člana | Korisnici | `PATCH /api/users/:id/status` | Članovi → Deaktiviraj / Aktiviraj |
| FZ-1.8 Dodela uloge | Korisnici | `PATCH /api/users/:id/role` | Članovi → izbor uloge (samo admin) |
| FZ-1.9 Pregled istorije aktivnosti | Korisnici | `GET /api/audit-log` | Istorija aktivnosti (`/audit-log`) |
| | Katalog (Osoba 2) | | |
| | Pozajmice (Osoba 3) | | |
| | Notifikacije i analitika (Osoba 4) | | |

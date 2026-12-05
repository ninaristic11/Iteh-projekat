# Ekrani

Svaka osoba dodaje screenshotove svojih ekrana u `docs/screenshots/` i ovde ih navodi.

## Korisnici, uloge i istorija aktivnosti (Osoba 1)

### Prijava
Gost unosi email i lozinku. Posle prijave vidi meni prema svojoj ulozi.

![Prijava](screenshots/01-prijava.png)

### Registracija sa proverom podataka
Novi nalog uvek dobija ulogu člana. Greške se prikazuju uz polje na koje se odnose.

![Registracija](screenshots/02-registracija-validacija.png)

### Prijava deaktiviranog naloga
Deaktiviran korisnik ne može da se prijavi.

![Deaktiviran nalog](screenshots/03-prijava-deaktiviran-nalog.png)

### Profil (član)
![Profil](screenshots/04-profil-clan.png)

### Zabranjen pristup (403)
Član koji otvori stranicu za moderatora ili administratora dobija ovu stranicu. Backend istovremeno vraća 403.

![403](screenshots/05-zabranjen-pristup-403.png)

### Početna (administrator)
Meni prikazuje „Članovi“ i „Istorija aktivnosti“ samo administratoru i moderatoru.

![Početna](screenshots/06-pocetna-admin.png)

### Upravljanje članovima (administrator)
Pretraga, filter po ulozi i statusu, promena uloge i aktiviranje/deaktiviranje. Administrator ne može da menja sopstveni nalog.

![Članovi](screenshots/07-clanovi-admin.png)

### Potvrda deaktivacije (reusable `ConfirmModal`)
![Potvrda](screenshots/08-deaktivacija-potvrda.png)

### Istorija aktivnosti
Sve prijave, odjave, neuspešne prijave, promene statusa i uloga, sa filterom po akciji i periodu.

![Istorija aktivnosti](screenshots/09-istorija-aktivnosti.png)

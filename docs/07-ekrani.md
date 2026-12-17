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


## Katalog i inventar

### Katalog
Svi korisnici, i gosti, vide sve naslove sa koricom, autorima, godinom i žanrovima. Na dnu svake kartice piše koliko je primeraka slobodno, zeleno ako ima slobodnih i crveno ako su svi zauzeti. Kartica je reusable komponenta `BookCard`, koju koriste i preporuke.

![Katalog](screenshots/19-katalog.png)

### Pretraga i filteri
Pretraga radi po naslovu, autoru i ISBN-u i ne čeka dugme, nego se pokreće kratko posle kucanja. Može se suziti na autora, žanr ili samo naslove koji imaju slobodan primerak, i poredati po naslovu ili od najnovijih.

![Pretraga i filteri](screenshots/20-katalog-pretraga-filteri.png)

### Detalji knjige (bibliotekar)
Prikazuju podatke o izdanju, opis, broj primeraka po statusu i tabelu primeraka sa inventarskim brojevima. Bibliotekar ovde dodaje primerak, otpisuje ga ili briše, i menja ili briše knjigu. Ostali korisnici vide isti ekran bez dugmadi za izmenu.

![Detalji knjige](screenshots/21-detalji-knjige-bibliotekar.png)

### Nova knjiga sa podacima sa Open Library
Bibliotekar unese ISBN i izabere „Preuzmi podatke“. Naslov, autori, godina, žanrovi i korica se popune sa Open Library, a bibliotekar ih proveri pre čuvanja. Ako servis ne nađe knjigu, podaci se unose ručno.

![Nova knjiga preko ISBN-a](screenshots/22-nova-knjiga-isbn.png)

### Otpis primerka
Oštećen ili izgubljen primerak se označava kao nedostupan. Više se ne računa u slobodne i ne može se izdati, a kada se popravi vraća se u ponudu. Izdati i rezervisani primerci nemaju ovo dugme, jer njihov status vodi modul pozajmica.

![Otpis primerka](screenshots/23-otpis-primerka.png)

### Izmene kataloga u istoriji aktivnosti
Svako dodavanje, izmena i brisanje knjige ili primerka vidi se u istoriji aktivnosti, sa imenom bibliotekara koji je to uradio.

![Istorija aktivnosti za katalog](screenshots/24-istorija-aktivnosti-katalog.png)


## Notifikacije, analitika i preporuke (Osoba 4)

### Analitički dashboard

Administrator i bibliotekar imaju pristup analitičkom dashboardu. Prikazuju se ukupan broj pozajmica, aktivnih članova, rezervacija i naslova knjiga pomoću reusable komponente `StatCard`.

Interaktivni grafikoni prikazuju mesečnu aktivnost pozajmica i rezervacija, najpopularnije žanrove i knjige, kao i najaktivnije članove biblioteke. Podaci se učitavaju iz baze preko API rute `/api/analytics`.

![Analitički dashboard](screenshots/12-analiticki-dashboard.png)

### Personalizovane preporuke knjiga

Prijavljeni član dobija do šest preporučenih knjiga na osnovu autora i žanrova iz istorije svojih pozajmica.

Za prikaz knjiga ponovo se koristi komponenta `BookCard`, dopunjena razlozima preporučivanja. Član može da vidi dostupnost primeraka i otvori detalje preporučene knjige.

![Personalizovane preporuke](screenshots/13-personalizovane-preporuke.png)

### Preporuke za člana bez istorije pozajmica

Članovima koji nemaju prethodne pozajmice sistem preporučuje popularne i novije naslove iz kataloga.

![Preporuke za novog člana](screenshots/14-preporuke-novi-clan.png)

### Email potvrda ulaska u red čekanja

Nakon uspešnog ulaska u red čekanja član dobija email potvrdu.

![Potvrda ulaska u red čekanja](screenshots/15-email-potvrda-reda-cekanja.png)

### Email obaveštenje o dostupnosti knjige

Kada se članu ponudi primerak knjige, sistem šalje email sa informacijama o ponudi i krajnjem roku za prihvatanje.

![Dostupnost knjige](screenshots/16-email-dostupnost-knjige.png)

### Email podsetnik za vraćanje knjige

Sistem automatski šalje podsetnik članu kada se približava rok za vraćanje knjige.

![Podsetnik za vraćanje](screenshots/17-email-podsetnik.png)

### Email obaveštenje o kašnjenju

Ako član ne vrati knjigu do predviđenog roka, sistem šalje obaveštenje o kašnjenju.

![Obaveštenje o kašnjenju](screenshots/18-email-kasnjenje.png)

Detaljan opis email servisa i rezultati testiranja nalaze se u dokumentu [Email notifikacije](10-email-notifikacije.md).

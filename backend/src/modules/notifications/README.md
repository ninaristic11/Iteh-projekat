
# Modul za email notifikacije

## Opis modula
Modul omogućava slanje automatskih email obaveštenja korisnicima biblioteke putem Brevo API servisa.

Email servis je implementiran kao višekratno upotrebljiva funkcionalnost koju mogu koristiti drugi moduli aplikacije.

## Konfiguracija
U backend/.env fajlu koriste se sledeće promenljive:

- EMAIL_MODE - režim rada (mock ili brevo)
- BREVO_API_KEY - API ključ Brevo servisa
- EMAIL_FROM_NAME - naziv pošiljaoca
- EMAIL_FROM_ADDRESS - verifikovana adresa pošiljaoca

API ključ se ne postavlja na GitHub.

## Režimi rada
- mock - simulacija slanja mejlova bez stvarne isporuke.
  Koristi se tokom lokalnog razvoja i testiranja.
- brevo - stvarno slanje mejlova putem Brevo API-ja.

Za korišćenje mock režima nije potreban API ključ.

## Funkcija za slanje mejlova
sendEmail(to, subject, html)

Parametri:
- to - email adresa primaoca
- subject - naslov mejla
- html - HTML sadržaj mejla

Funkcija je asinhrona i poziva se pomoću await.

## Dostupni HTML šabloni

| Funkcija | Namena |
|---|---|
| reservationConfirmation(userName, bookTitle) | Potvrda rezervacije |
| bookAvailable(userName, bookTitle) | Obaveštenje o dostupnosti knjige |
| loanReminder(userName, bookTitle, dueDate) | Podsetnik na vraćanje knjige |
| overdueReminder(userName, bookTitle, dueDate) | Obaveštenje o kašnjenju |

Parametar dueDate prosleđuje se kao formatiran datum, na primer 11.12 2026.

## Primer korišćenja
Primer importa iz drugog modula unutar src/modules:

```javascript
import { sendEmail } from '../notifications/notifications.service.js';

import {
  reservationConfirmation
} from '../notifications/notifications.templates.js';

await sendEmail(
  'korisnik@example.com',
  'Potvrda rezervacije',
  reservationConfirmation('Ana', 'Mali princ')
);
```
## Obrada grešaka
Funkcija sendEmail prijavljuje grešku ukoliko nedostaju obavezni parametri, konfiguracija nije ispravna ili
Brevo API odbije zahtev za slanje.

Modul koji poziva email servis treba da obradi potencijalne greške pomoću try/catch bloka.

## Testiranje
- Uspešno testirano slanje putem Brevo API-ja.
- Uspešno testirana isporuka sva četiri HTML šablona.
- Uspešno testiran mock režim rada.

## Tehnologije
- Node.js
- JavaScript
- Brevo REST API
- HTML i inline CSS

## Dalja integracija

Email servis i šabloni su spremni za povezivanje sa modulima za rezervacije i pozajmice.

Automatsko aktiviranje obaveštenja biće realizovano prilikom integracije sa odgovarajućim poslovnim procesima.

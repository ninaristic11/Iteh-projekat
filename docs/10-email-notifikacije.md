
# Email notifikacije (Osoba 4)

## Opis modula

Modul email notifikacija omogućava automatsko obaveštavanje članova biblioteke o događajima vezanim za pozajmice i red čekanja.

Cilj modula je pravovremeno informisanje članova, smanjenje kašnjenja pri vraćanju knjiga i efikasnije upravljanje rezervacijama.

## Struktura modula

Modul se nalazi u direktorijumu `backend/src/modules/notifications/`.

| Fajl | Odgovornost |
|---|---|
| `notifications.service.js` | zajednički servis za slanje email poruka |
| `notifications.templates.js` | HTML šabloni email poruka |
| `README.md` | tehnička dokumentacija i uputstvo za korišćenje servisa |

## Vrste email notifikacija

| Notifikacija | Događaj koji pokreće slanje |
|---|---|
| Potvrda ulaska u red čekanja | član se uspešno prijavi u red čekanja |
| Dostupnost knjige | primerak je ponuđen članu iz reda čekanja |
| Podsetnik za vraćanje | rok za vraćanje ističe u naredna 24 sata |
| Obaveštenje o kašnjenju | rok za vraćanje knjige je istekao |

Potvrda ulaska u red čekanja ne predstavlja ponudu primerka. Obaveštenje o dostupnosti sadrži rok do kojeg član može da prihvati ponudu.

## Integracija sa spoljnim servisom

Za slanje email poruka koristi se Brevo API.

Zajednička funkcija `sendEmail(to, subject, html)` prima adresu primaoca, naslov i HTML sadržaj poruke.

Servis podržava dva režima rada:

- **Mock:** simulacija slanja i prikaz informacija u terminalu, bez stvarnog slanja poruke.
- **Brevo:** stvarno slanje email poruka preko eksternog API-ja.

Režim rada i pristupni podaci definišu se kroz promenljive okruženja. API ključ se ne čuva u izvornom kodu niti se objavljuje na GitHub-u.

## Integracija sa pozajmicama i rezervacijama

Email servis poziva se iz modula pozajmica i rezervacija nakon odgovarajućih poslovnih događaja.

Biblioteka `node-cron` omogućava automatsko izvršavanje zakazanih poslova:

- Provera isteka ponuda iz reda čekanja izvršava se svakog minuta.
- Provera rokova vraćanja i kašnjenja izvršava se svakog dana u 09:00, u vremenskoj zoni `Europe/Belgrade`.

Uspešno poslati podsetnici i obaveštenja o kašnjenju evidentiraju se u istoriji aktivnosti, čime se sprečava njihovo ponovno slanje za istu pozajmicu pri narednim proverama.

Greška pri slanju email poruke ne poništava uspešno izvršenu poslovnu operaciju.

## Dijagram sekvence: automatski podsetnici

```mermaid
sequenceDiagram
    participant Cron as node-cron
    participant Loans as Servis pozajmica
    participant DB as PostgreSQL preko Prisma
    participant Email as Email servis
    participant Brevo as Brevo API
    actor Clan as Član

    Cron->>Loans: Dnevna provera rokova u 09:00
    Loans->>DB: Učitavanje aktivnih pozajmica i istorije slanja
    DB-->>Loans: Podaci o pozajmicama
    loop Pozajmice za koje obaveštenje nije poslato
        alt Rok ističe u naredna 24 sata
            Loans->>Email: Pošalji podsetnik
        else Rok je istekao
            Loans->>Email: Pošalji obaveštenje o kašnjenju
        end
        Email->>Brevo: HTTP zahtev za slanje poruke
        alt Uspešno slanje
            Brevo-->>Email: Potvrda slanja
            Brevo-->>Clan: Email obaveštenje
            Email-->>Loans: Uspešan rezultat
            Loans->>DB: Evidentiranje slanja u istoriji aktivnosti
        else Greška pri slanju
            Brevo-->>Email: Greška
            Email-->>Loans: Neuspešno slanje
        end
    end
```

## Testiranje

Email servis je testiran samostalno, a zatim i u okviru integracije sa modulom pozajmica i rezervacija.

| Testni scenario | Rezultat |
|---|---|
| Slanje poruke u mock režimu | uspešno |
| Stvarno slanje preko Brevo API-ja | uspešno |
| Potvrda ulaska u red čekanja | uspešno |
| Obaveštenje o dostupnosti knjige nakon vraćanja primerka | uspešno |
| Podsetnik za vraćanje knjige | uspešno |
| Obaveštenje o kašnjenju | uspešno |
| Sprečavanje ponovnog slanja podsetnika | uspešno |
| Sprečavanje ponovnog slanja obaveštenja o kašnjenju | uspešno |
| Automatsko izvršavanje zakazanog posla | uspešno |

Automatsko izvršavanje dnevnog posla provereno je privremenim podešavanjem intervala na jedan minut. Nakon testiranja vraćen je originalni termin izvršavanja u 09:00.

## Dokazi o testiranju

### Potvrda ulaska u red čekanja

![Potvrda ulaska u red čekanja](screenshots/15-email-potvrda-reda-cekanja.png)

### Obaveštenje o dostupnosti knjige

![Dostupnost knjige](screenshots/16-email-dostupnost-knjige.png)

### Podsetnik za vraćanje knjige

![Podsetnik za vraćanje](screenshots/17-email-podsetnik.png)

### Obaveštenje o kašnjenju

![Obaveštenje o kašnjenju](screenshots/18-email-kasnjenje.png)

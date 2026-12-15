
# Use-case opisi: analitika i preporuke (Osoba 4)

## UC-4.1 Pregled analitičkog dashboarda

- **Primarni akteri:** administrator i bibliotekar.
- **Preduslovi:** korisnik je prijavljen i ima ulogu administratora ili bibliotekara.
- **Osnovni tok:** korisnik bira Dashboard iz navigacionog menija. Sistem učitava podatke o knjigama, članovima, pozajmicama i rezervacijama. Prikazuje ključne pokazatelje, mesečnu aktivnost u poslednjih šest meseci, najpopularnije žanrove i knjige, kao i najaktivnije članove.
- **Alternativni tokovi:** ako nema podataka za određeni grafikon, sistem prikazuje odgovarajuću poruku ili nulte vrednosti. Ako učitavanje ne uspe, korisniku se prikazuje poruka o grešci i mogućnost ponovnog pokušaja. Korisnicima bez odgovarajuće uloge pristup je zabranjen.
- **Ishod:** korisnik ima pregled statističkih podataka o poslovanju biblioteke.

## UC-4.2 Pregled personalizovanih preporuka

- **Primarni akter:** aktivan član.
- **Preduslovi:** član je prijavljen i ima istoriju pozajmica.
- **Osnovni tok:** član bira opciju „Preporuke za vas“. Sistem analizira autore i žanrove prethodno pozajmljenih knjiga, izračunava bodove za potencijalne preporuke i izuzima naslove koje je član već pozajmljivao. Prikazuje do šest najbolje rangiranih knjiga, njihovu dostupnost i razloge preporučivanja. Član može da otvori detalje preporučene knjige.
- **Alternativni tokovi:** ako nema dovoljno knjiga koje odgovaraju interesovanjima člana, lista se dopunjava drugim naslovima prema popularnosti i datumu dodavanja u katalog. Ako nema odgovarajućih naslova, prikazuje se poruka da trenutno nema preporuka. U slučaju greške korisnik može ponovo da pokrene učitavanje.
- **Ishod:** član dobija preporuke prilagođene svojoj istoriji pozajmica, ukoliko postoje odgovarajući naslovi.

## UC-4.3 Pregled preporuka za člana bez istorije pozajmica

- **Primarni akter:** aktivan član bez prethodnih pozajmica.
- **Preduslovi:** član je prijavljen, ali nema evidentirane pozajmice.
- **Osnovni tok:** član otvara stranicu „Preporuke za vas“. Sistem utvrđuje da ne postoji istorija pozajmica i rangira knjige prema ukupnom broju pozajmica i datumu dodavanja u katalog. Prikazuje do šest preporučenih naslova i odgovarajuće razloge preporučivanja.
- **Alternativni tokovi:** ako knjige nemaju evidentirane pozajmice, prednost imaju noviji naslovi u katalogu. Ako nema odgovarajućih knjiga, sistem prikazuje poruku i omogućava prelazak na katalog.
- **Ishod:** član dobija predloge za čitanje i bez prethodne istorije pozajmica.

## Dijagram sekvence: pregled analitičkog dashboarda

```mermaid
sequenceDiagram
    actor Korisnik as Administrator / Bibliotekar
    participant UI as React aplikacija
    participant API as Analytics API
    participant DB as PostgreSQL preko Prisma

    Korisnik->>UI: Otvara Dashboard
    UI->>API: GET /api/analytics
    API->>API: Provera autentifikacije i uloge
    alt Dozvoljen pristup
        API->>DB: Učitavanje podataka biblioteke
        DB-->>API: Podaci o korisnicima, knjigama i pozajmicama
        API->>API: Izračunavanje statistike
        API-->>UI: Zbirni podaci
        UI-->>Korisnik: StatCard komponente i grafikoni
    else Nedozvoljen pristup
        API-->>UI: Greška 401/403
        UI-->>Korisnik: Poruka o nedozvoljenom pristupu
    end
```

## Dijagram sekvence: preporučivanje knjiga

```mermaid
sequenceDiagram
    actor Clan as Član
    participant UI as React aplikacija
    participant API as Recommendations API
    participant DB as PostgreSQL preko Prisma

    Clan->>UI: Otvara Preporuke za vas
    UI->>API: GET /api/recommendations
    API->>API: Provera autentifikacije i uloge
    alt Dozvoljen pristup
        API->>DB: Učitavanje istorije pozajmica člana
        DB-->>API: Prethodne pozajmice
        API->>DB: Učitavanje potencijalnih preporuka
        DB-->>API: Knjige, autori, žanrovi i primerci
        alt Član ima istoriju pozajmica
            API->>API: Bodovanje prema autorima i žanrovima
        else Član nema istoriju pozajmica
            API->>API: Rangiranje prema popularnosti i datumu dodavanja
        end
        API-->>UI: Do šest preporučenih knjiga
        UI-->>Clan: Prikaz knjiga i razloga preporučivanja
    else Nedozvoljen pristup
        API-->>UI: Greška 401/403
        UI-->>Clan: Poruka o nedozvoljenom pristupu
    end
```

## Use-case dijagram

![Use-case dijagram analitike, preporuka i notifikacija](dijagrami/use-case-analitika-preporuke-notifikacije.png)

Izvorni fajl: [SVG dijagram](dijagrami/use-case-analitika-preporuke-notifikacije.svg).

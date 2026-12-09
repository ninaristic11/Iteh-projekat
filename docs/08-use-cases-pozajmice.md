# Use-case opisi: pozajmice i red čekanja (Osoba 3)

## UC-3.1 Izdavanje primerka članu

- **Primarni akter:** bibliotekar.
- **Preduslovi:** bibliotekar je prijavljen; član je aktivan; izabrani primerak je dostupan ili je rezervisan baš za tog člana nakon prihvatanja ponude.
- **Osnovni tok:** bibliotekar pronađe člana, izabere naslov i primerak, odredi rok vraćanja i potvrdi izdavanje. Sistem kreira aktivnu pozajmicu, menja status primerka u `LOANED` i beleži događaj u istoriji aktivnosti.
- **Alternativni tok:** ako član nije aktivan ili primerak nije dostupan tom članu, sistem odbija izdavanje i prikazuje razlog.
- **Ishod:** pozajmica je aktivna, primerak je izdat, rok vraćanja je sačuvan.

## UC-3.2 Vraćanje primerka i obračun kašnjenja

- **Primarni akter:** bibliotekar.
- **Preduslovi:** postoji aktivna pozajmica za primerak.
- **Osnovni tok:** bibliotekar evidentira vraćanje. Sistem čuva vreme vraćanja, zatvara pozajmicu, obračunava kašnjenje po stopi od **50 RSD za svaki započeti kalendarski dan kašnjenja** u vremenskoj zoni `Europe/Belgrade` i beleži vraćanje i iznos u istoriji aktivnosti.
- **Nastavak sa redom čekanja:** ako postoje članovi koji čekaju naslov, sistem primerak rezerviše i šalje ponudu prvom članu u redu na 24 sata. Ako red ne postoji, primerak postaje dostupan.
- **Obaveštenje:** ako primerak bude ponuđen članu iz reda, sistem mu šalje email sa krajnjim rokom od 24 sata. Greška pri slanju emaila ne poništava vraćanje.
- **Ishod:** vraćanje i eventualni penal su evidentirani; primerak je dostupan ili ponuđen članu iz reda.

## UC-3.3 Ulazak u red čekanja

- **Primarni akter:** aktivan član.
- **Preduslovi:** član je prijavljen i za naslov nema dostupnih primeraka.
- **Osnovni tok:** član izabere naslov i uđe u red. Sistem kreira rezervaciju sa statusom `WAITING` i vremenom prijave.
- **Alternativni tok:** ako je primerak u međuvremenu postao dostupan ili član već ima aktivnu rezervaciju za isti naslov, sistem odbija zahtev.
- **Obaveštenje:** sistem šalje članu email potvrdu ulaska u red. Potvrda nije ponuda primerka.
- **Ishod:** član čeka u redu za izabrani naslov.

## UC-3.4 Prihvatanje ili odbijanje ponude

- **Primarni akter:** član kome je ponuđen primerak.
- **Preduslovi:** status rezervacije je `OFFERED` i nije istekao rok ponude.
- **Osnovni tok:** sistem postavlja ponudu na 24 sata. Član može da je prihvati; tada rezervacija prelazi u `ACCEPTED`, a bibliotekar može da izda rezervisani primerak tom članu.
- **Alternativni tokovi:** član može da odbije ponudu ili da ne odgovori do isteka roka. Član koji odbije ponudu napušta taj red i sistem nudi primerak sledećem. Ako član ne odgovori do isteka roka, vraća se na kraj reda, a ponuda prelazi sledećem članu. Ako nema drugog člana, ponovo se razmatra postojeći red.
- **Obaveštenja:** kada se primerak ponudi sledećem članu posle odbijanja ili isteka, sistem mu šalje email sa rokom ponude. Dnevni posao šalje i jedan podsetnik u poslednja 24 sata pre roka vraćanja i jedno obaveštenje nakon isteka roka.
- **Ishod:** ponuda je prihvaćena, odbijena ili je istekla; red i status primerka su ažurirani.

## Dijagram sekvence: izdavanje primerka

```mermaid
sequenceDiagram
    actor Bibliotekar
    participant UI as React aplikacija
    participant API as Loans API
    participant DB as PostgreSQL preko Prisma
    participant Audit as Istorija aktivnosti

    Bibliotekar->>UI: Pronađe člana i izabere primerak i rok
    UI->>API: POST /api/loans {memberId, copyId, dueAt}
    API->>DB: Proveri aktivnog člana i status primerka
    DB-->>API: Član i primerak
    alt Dostupan primerak ili ponuda prihvaćena za ovog člana
        API->>DB: Transakcija: kreiraj Loan, postavi Copy na LOANED
        DB-->>API: Sačuvana pozajmica
        API->>Audit: Beleži LOAN_ISSUED
        API-->>UI: 201 Pozajmica
        UI-->>Bibliotekar: Prikaže uspeh i osveži evidenciju
    else Član ili primerak ne ispunjava uslove
        API-->>UI: Greška 404/409 sa razlogom
        UI-->>Bibliotekar: Prikaže poruku o grešci
    end
```

Dijagram vraćanja i prosleđivanja ponude nalazi se u [`dijagrami/sekvenca-vracanje-i-red-cekanja.svg`](dijagrami/sekvenca-vracanje-i-red-cekanja.svg).

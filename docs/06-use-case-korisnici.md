# Use case: korisnici, uloge i istorija aktivnosti

Autor: Osoba 1

## Dijagram

![Use case dijagram](dijagrami/use-case-korisnici.png)

Izvorni fajl: [`dijagrami/use-case-korisnici.svg`](dijagrami/use-case-korisnici.svg). Isti odnosi u Mermaid-u:

```mermaid
flowchart LR
  G(["Gost"])
  C(["Član"])
  M(["Moderator"])
  A(["Administrator"])
  P(["Prijavljen korisnik"])

  C -.->|je| P
  M -.->|je| P
  A -.->|je| P

  G --- UC1["Registracija"]
  G --- UC2["Prijava"]
  P --- UC3["Odjava"]
  P --- UC4["Pregled profila"]
  M --- UC5["Pregled korisnika"]
  A --- UC5
  M --- UC6["Aktiviranje / deaktiviranje naloga"]
  A --- UC6
  A --- UC7["Dodela uloge"]
  M --- UC8["Pregled istorije aktivnosti"]
  A --- UC8
  UC6 -.->|include| UC9["Upis u istoriju"]
  UC7 -.->|include| UC9
  UC2 -.->|include| UC9
```

## UC2: Prijava

- **Akter:** Gost
- **Preduslov:** korisnik ima nalog.
- **Osnovni tok:**
  1. Korisnik otvara stranicu za prijavu i unosi email i lozinku.
  2. Sistem proverava podatke i da li je nalog aktivan.
  3. Sistem prijavljuje korisnika, upisuje prijavu u istoriju i prikazuje početnu stranu sa menijem za njegovu ulogu.
- **Alternativni tokovi:**
  - 2a. Pogrešan email ili lozinka: sistem prikazuje „Pogrešan email ili lozinka“ i upisuje neuspešnu prijavu u istoriju.
  - 2b. Nalog je deaktiviran: sistem prikazuje „Nalog je deaktiviran“.
- **Postuslov:** korisnik je prijavljen.

## UC6: Deaktiviranje naloga

- **Akteri:** Moderator, Administrator
- **Preduslov:** akter je prijavljen; ciljni nalog je aktivan.
- **Osnovni tok:**
  1. Akter otvara listu članova i po potrebi filtrira ili pretražuje.
  2. Akter bira „Deaktiviraj“ kod korisnika.
  3. Sistem traži potvrdu.
  4. Akter potvrđuje.
  5. Sistem menja status, upisuje akciju u istoriju i osvežava listu.
- **Alternativni tokovi:**
  - 2a. Moderator pokušava da deaktivira nekog ko nije član: dugme nije prikazano, a server bi vratio 403.
  - 2b. Akter pokušava da deaktivira sopstveni nalog: sistem odbija akciju.
  - 4a. Akter otkazuje: ništa se ne menja.
- **Postuslov:** korisnik ne može da se prijavi; ako je prijavljen, sledeći zahtev mu se odbija.

## UC7: Dodela uloge

- **Akter:** Administrator
- **Osnovni tok:**
  1. Administrator otvara listu članova.
  2. Kod korisnika bira novu ulogu iz padajuće liste.
  3. Sistem menja ulogu i upisuje akciju sa starom i novom ulogom u istoriju.
- **Alternativni tok:** 2a. Administrator ne može da menja sopstvenu ulogu.
- **Postuslov:** korisnik odmah ima prava nove uloge.

## UC8: Pregled istorije aktivnosti

- **Akteri:** Moderator, Administrator
- **Osnovni tok:**
  1. Akter otvara „Istorija aktivnosti“.
  2. Sistem prikazuje poslednje akcije, od najnovije: vreme, korisnik, akcija, objekat, detalji.
  3. Akter filtrira po vrsti akcije i periodu i lista se po stranama.
- **Postuslov:** nema izmena podataka.

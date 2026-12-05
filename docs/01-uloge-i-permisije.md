# Uloge i permisije

Autor: Osoba 1 (modul korisnika)

## Uloge

| Uloga | Oznaka u sistemu | Opis |
|---|---|---|
| Gost | — | Neulogovan posetilac. Nema nalog u bazi. Može da pregleda katalog i da se registruje. |
| Član | `MEMBER` | Korisnik biblioteke. Pozajmljuje i rezerviše knjige, ulazi u red čekanja, dobija preporuke. Uloga koju dobija svaki novi nalog. |
| Bibliotekar | `LIBRARIAN` | Zaposleni koji vodi katalog i inventar, izdaje i vraća knjige i prati analitiku. |
| Moderator | `MODERATOR` | Brine o članovima: aktivira i deaktivira naloge i prati istoriju aktivnosti. |
| Administrator | `ADMIN` | Upravlja sistemom: dodeljuje uloge, upravlja svim nalozima osim drugih administratora, ima uvid u istoriju i analitiku. |

Gost se ne računa kao uloga jer nema zapis u bazi.

## Matrica permisija

| Funkcionalnost | Gost | Član | Bibliotekar | Moderator | Admin |
|---|:-:|:-:|:-:|:-:|:-:|
| Registracija i prijava | ✓ | — | — | — | — |
| Odjava, pregled svog profila | ✗ | ✓ | ✓ | ✓ | ✓ |
| Pregled i pretraga kataloga | ✓ | ✓ | ✓ | ✓ | ✓ |
| Dodavanje i izmena naslova i primeraka | ✗ | ✗ | ✓ | ✗ | ✗ |
| Pozajmica, rezervacija, ulazak u red čekanja | ✗ | ✓ | ✗ | ✗ | ✗ |
| Pregled svojih pozajmica i penala | ✗ | ✓ | ✗ | ✗ | ✗ |
| Izdavanje i vraćanje primerka, evidencija penala | ✗ | ✗ | ✓ | ✗ | ✗ |
| Preporuke knjiga | ✗ | ✓ | ✗ | ✗ | ✗ |
| Dashboard (analitika) | ✗ | ✗ | ✓ | ✗ | ✓ |
| Pregled liste korisnika | ✗ | ✗ | ✗ | ✓ | ✓ |
| Aktiviranje / deaktiviranje člana | ✗ | ✗ | ✗ | ✓ | ✓ |
| Aktiviranje / deaktiviranje bibliotekara i moderatora | ✗ | ✗ | ✗ | ✗ | ✓ |
| Dodela uloga | ✗ | ✗ | ✗ | ✗ | ✓ |
| Istorija aktivnosti (audit log) | ✗ | ✗ | ✗ | ✓ | ✓ |

## Poslovna pravila

1. Pozajmljuje samo uloga **Član**. Administrator, moderator i bibliotekar ne mogu da pozajme knjigu sa svojim nalogom; za to im treba poseban članski nalog.
2. Registracijom se uvek dobija uloga **Član**. Ostale uloge dodeljuje isključivo administrator.
3. **Deaktiviran** nalog ne može da se prijavi. Ako je korisnik već prijavljen, sledeći zahtev mu se odbija (status se proverava na svakom zahtevu).
4. Niko ne može da menja status ili ulogu **sopstvenog** naloga, pa sistem ne može slučajno da ostane bez administratora.
5. Status administratora ne može da menja niko kroz aplikaciju.
6. Moderator menja status samo članovima.
7. Svaka promena statusa i uloge, kao i prijava, odjava i neuspešna prijava, upisuje se u istoriju aktivnosti.

## Implementacija

- Backend: `requireAuth` proverava JWT i aktivnost naloga, `requireRole(...uloge)` proverava ulogu (`backend/src/middleware/auth.js`). Pravilo „ko kome menja status“ je u `backend/src/constants/roles.js`.
- Frontend: `ProtectedRoute` i meni po ulogama samo sakrivaju ono što korisnik ne sme. Prava zaštita je uvek na backendu.

| Kod odgovora | Značenje |
|---|---|
| 401 `UNAUTHENTICATED` / `INVALID_TOKEN` | korisnik nije prijavljen ili je sesija istekla |
| 403 `FORBIDDEN` | prijavljen je, ali uloga nema dozvolu |
| 403 `ACCOUNT_DEACTIVATED` | nalog je deaktiviran |

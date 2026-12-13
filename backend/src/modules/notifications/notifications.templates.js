function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function emailLayout(title, content) {
  return `
    <div style="font-family: Arial, sans-serif;
                max-width: 600px; margin: auto;
                color: #333;">
      <div style="background-color: #1e3a5f;
                  color: white; padding: 20px;
                  text-align: center;">
        <h1>Biblioteka</h1>
      </div>

      <div style="padding: 25px;">
        <h2>${title}</h2>
        ${content}
        <p>Srdačan pozdrav,<br>Tim biblioteke</p>
      </div>

      <div style="background-color: #f4f4f4;
                  padding: 15px; text-align: center;
                  font-size: 12px;">
        Ovo je automatski generisana poruka.
      </div>
    </div>
  `;
}

// Potvrda rezervacije knjige
export function reservationConfirmation(userName, bookTitle) {
  return emailLayout('Potvrda ulaska u red čekanja', `
    <p>Poštovani/a ${escapeHtml(userName)},</p>
    <p>Uspešno ste se prijavili u red čekanja za knjigu
       <strong>${escapeHtml(bookTitle)}</strong>.</p>
    <p>Poslaćemo vam email kada vam primerak bude ponuđen.</p>
  `);
}

// Obaveštenje o dostupnosti knjige
export function bookAvailable(userName, bookTitle, expiresAt) {
  const deadline = expiresAt
    ? `<p>Ponudu prihvatite najkasnije do <strong>${escapeHtml(expiresAt)}</strong>.</p>`
    : '<p>Ponudu možete prihvatiti u roku od 24 sata.</p>';

  return emailLayout('Knjiga je dostupna', `
    <p>Poštovani/a ${escapeHtml(userName)},</p>
    <p>Dobili ste ponudu za primerak knjige
       <strong>${escapeHtml(bookTitle)}</strong>.</p>
    ${deadline}
    <p>Možete je preuzeti u biblioteci.</p>
  `);
}

// Podsetnik na rok vraćanja knjige
export function loanReminder(userName, bookTitle, dueDate) {
  return emailLayout('Podsetnik na vraćanje knjige', `
    <p>Poštovani/a ${escapeHtml(userName)},</p>
    <p>Približava se rok za vraćanje knjige
       <strong>${escapeHtml(bookTitle)}</strong>.</p>
    <p>Rok za vraćanje:
       <strong>${escapeHtml(dueDate)}</strong></p>
    <p>Molimo vas da knjigu vratite na vreme.</p>
  `);
}

// Obaveštenje o prekoračenju roka
export function overdueReminder(userName, bookTitle, dueDate) {
  return emailLayout('Prekoračen rok vraćanja', `
    <p>Poštovani/a ${escapeHtml(userName)},</p>
    <p>Rok za vraćanje knjige
       <strong>${escapeHtml(bookTitle)}</strong>
       je istekao.</p>
    <p>Predviđeni datum vraćanja:
       <strong>${escapeHtml(dueDate)}</strong></p>
    <p>Molimo vas da knjigu vratite što pre.</p>
  `);
}
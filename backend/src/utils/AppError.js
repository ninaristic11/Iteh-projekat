// Greška sa HTTP statusom i kodom. Baci je iz bilo kog servisa:
//   throw new AppError(404, 'BOOK_NOT_FOUND', 'Knjiga ne postoji');
export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

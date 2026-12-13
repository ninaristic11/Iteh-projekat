import { Link } from 'react-router-dom';
import { Badge } from './Badge.jsx';
import Icon from './Icon.jsx';

// Kartica knjige za katalog i preporuke.
//   <BookCard book={book} />                     cela kartica je link ka /catalog/:id
//   <BookCard book={book} to={null} footer={…} /> bez linka, sa sopstvenim dugmićima
export function BookCard({ book, to = `/catalog/${book.id}`, footer }) {
  const authors = book.authors?.map((a) => a.name).join(', ') || 'Nepoznat autor';
  const available = book.availableCopies ?? 0;
  const total = book.totalCopies ?? 0;

  const body = (
    <>
      <div className="book-cover">
        {book.coverUrl ? (
          <img src={book.coverUrl} alt="" loading="lazy" />
        ) : (
          <span className="book-cover-placeholder" aria-hidden="true">
            <Icon name="book" size={28} />
          </span>
        )}
      </div>

      <div className="book-info">
        <h3 className="book-title">{book.title}</h3>
        <p className="book-authors">{authors}</p>
        {book.publishedYear && <p className="book-meta">{book.publishedYear}</p>}

        <div className="book-tags">
          {book.genres?.slice(0, 2).map((g) => (
            <Badge key={g.id}>{g.name}</Badge>
          ))}
        </div>

        <p className={`book-availability ${available > 0 ? 'is-available' : 'is-unavailable'}`}>
          {total === 0
            ? 'Nema primeraka'
            : available > 0
              ? `Dostupno ${available} od ${total}`
              : 'Svi primerci su zauzeti'}
        </p>
      </div>
    </>
  );

  return (
    <article className="book-card">
      {to ? (
        <Link to={to} className="book-card-link">
          {body}
        </Link>
      ) : (
        body
      )}
      {footer && <div className="book-card-footer">{footer}</div>}
    </article>
  );
}

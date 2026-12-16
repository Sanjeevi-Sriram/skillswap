// Read-only star rating, or clickable when onRate is passed.
export default function Stars({ value = 0, onRate }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((n) =>
        onRate ? (
          <button key={n} type="button" onClick={() => onRate(n)} title={`${n} star${n > 1 ? 's' : ''}`}>
            {n <= value ? '★' : '☆'}
          </button>
        ) : (
          <span key={n}>{n <= Math.round(value) ? '★' : '☆'}</span>
        )
      )}
    </span>
  );
}

export default function Pager({ meta, onPage }) {
  const pages = Math.ceil(meta.total / meta.page_size);
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="d-flex justify-content-center align-items-center gap-3 my-3">
      <button className="btn btn-outline-primary btn-sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</button>
      <span>Page {meta.page} of {pages}</span>
      <button className="btn btn-outline-primary btn-sm" disabled={meta.page >= pages} onClick={() => onPage(meta.page + 1)}>Next</button>
    </nav>
  );
}

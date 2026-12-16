import { Link } from 'react-router-dom';
import { useApi } from '../../hooks.js';
import { PAGES } from './pages.js';

const GROUPS = [...new Set(Object.values(PAGES).map(({ group }) => group))];

function State({ saved }) {
  if (saved?.draft_at) return <span className="badge bg-warning">Draft, not published</span>;
  const date = saved && new Date(saved.published_at).toLocaleDateString('en-IN', { dateStyle: 'medium' });
  return <small className="text-muted">{date ? 'Published ' + date : 'Not published yet'}</small>;
}

export default function ContentList() {
  const { data, error, loading, reload } = useApi('/admin/content');
  return (
    <section className="container py-3">
      <h1>Website content</h1>
      <p className="text-muted">Choose a page to change its texts, pictures and sections. Visitors see a change once you publish it.</p>
      {loading && <p>Loading pages…</p>}
      {error && <p role="alert">{error.message} <button type="button" className="btn btn-outline-primary btn-sm" onClick={reload}>Try again</button></p>}
      {data && GROUPS.map((group) => (
        <section key={group} className="content-group" aria-label={group}>
          <h2>{group}</h2>
          <ul>
            {Object.entries(PAGES).filter(([, page]) => page.group === group).map(([key, { name }]) => (
              <li key={key}>
                <Link className="card" to={'/admin/content/' + key}><strong>{name}</strong><State saved={data.find(({ page }) => page === key)} /></Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}

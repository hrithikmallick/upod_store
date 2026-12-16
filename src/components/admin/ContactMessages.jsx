import { useState } from 'react';
import { useApi } from '../../hooks.js';
import Pager from './Pager.jsx';

export default function ContactMessages() {
  const [page, setPage] = useState(1);
  const { data: messages, meta, error, loading, reload } = useApi(`/admin/messages?page=${page}&page_size=20`);

  return (
    <section className="container py-3">
      <h1>Contact messages</h1>
      {loading && <p>Loading messages…</p>}
      {error && <p role="alert">{error.message} <button className="btn btn-outline-primary btn-sm" onClick={reload}>Try again</button></p>}
      {messages?.length === 0 && <p>No messages yet.</p>}
      {messages?.map((item) => (
        <article className="card p-3 mb-3" key={item.id}>
          <h2 className="h5">{item.name}</h2>
          <p>{item.email} · {new Date(item.created_at).toLocaleString('en-IN')}</p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{item.message}</p>
        </article>
      ))}
      {meta && <Pager meta={meta} onPage={setPage} />}
    </section>
  );
}

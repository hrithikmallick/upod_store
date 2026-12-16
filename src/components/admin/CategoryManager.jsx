import { useState } from 'react';
import { api } from '../../api.js';
import { useApi } from '../../hooks.js';
import { SECTIONS } from '../../sections.js';

const EMPTY = { name: '', description: '', section: 'lifestyle' };
const label = (item) => item.name + (item.status === 'inactive' ? ' (inactive)' : '');

export default function CategoryManager() {
  const { data: categories = [], error, loading, reload } = useApi('/admin/categories');
  const [parent, setParent] = useState('');
  const [edit, setEdit] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const entries = parent ? categories.find((item) => String(item.id) === parent)?.subcategories ?? [] : categories;
  const current = entries.find((item) => String(item.id) === edit);
  const path = parent ? '/admin/subcategories' : '/admin/categories';

  const select = (id) => {
    const item = entries.find((entry) => String(entry.id) === id);
    setEdit(id);
    setForm(item ? { name: item.name, description: item.description ?? '', section: item.section ?? 'lifestyle' } : EMPTY);
  };

  const save = async (method, url, body, done) => {
    setBusy(true);
    setMessage('');
    try {
      await api(url, { method, body });
      setMessage(done);
      setEdit('');
      setForm(EMPTY);
      reload();
    } catch (failure) {
      setMessage([failure.message, ...(failure.fields ?? []).map((field) => field.message)].join(' '));
    } finally {
      setBusy(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    // The API does not return subcategory descriptions, so send one only when it was edited, never blank it.
    const { name, description, section } = form;
    const own = parent ? { category_id: Number(parent) } : { section };
    const edited = description !== (current?.description ?? '');
    if (current) save('PATCH', `${path}/${edit}`, { name, ...(edited && { description }), ...(!parent && { section }) }, 'Category saved.');
    else save('POST', path, { name, description, ...own }, 'Category created.');
  };

  const toggle = () => {
    const status = current.status === 'inactive' ? 'active' : 'inactive';
    save('PATCH', `${path}/${edit}`, { status }, `${current.name} is now ${status}.`);
  };

  return (
    <section className="container py-3">
      <h1>Manage categories</h1>
      {loading && <p>Loading categories…</p>}
      {error && <p role="alert">{error.message} <button className="btn btn-outline-primary btn-sm" onClick={reload}>Try again</button></p>}
      <form onSubmit={submit} className="vstack gap-3" style={{ maxWidth: 480 }}>
        <label>Parent category
          <select className="form-select" value={parent} onChange={(event) => {
            setParent(event.target.value);
            setEdit('');
            setForm(EMPTY);
          }}>
            <option value="">Top-level categories</option>
            {categories.map((item) => <option value={item.id} key={item.id}>{label(item)}</option>)}
          </select>
        </label>
        <label>Category to edit
          <select className="form-select" value={edit} onChange={(event) => select(event.target.value)}>
            <option value="">Create new</option>
            {entries.map((item) => <option value={item.id} key={item.id}>{label(item)}</option>)}
          </select>
        </label>
        <label>Name
          <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} maxLength={100} required />
        </label>
        <label>Description
          <textarea className="form-control" rows="2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </label>
        {!parent && <label>Shop section
          <select className="form-select" value={form.section} onChange={(event) => setForm({ ...form, section: event.target.value })}>
            {Object.entries(SECTIONS).map(([key, { name }]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>}
        <button type="submit" className="btn btn-primary" disabled={busy || loading}>Save category</button>
        {current && (
          <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={toggle}>
            {current.status === 'inactive' ? 'Activate' : 'Deactivate'} {current.name}
          </button>
        )}
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}

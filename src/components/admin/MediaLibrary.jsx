import { useState } from 'react';
import { ImageUp, RefreshCw, Trash2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { api } from '../../api.js';
import { useApi } from '../../hooks.js';
import { toWebPicture } from './image.js';
import { PAGES, pictureUrl, picturesIn } from './pages.js';

const place = (key) => (key.startsWith('category:') ? 'Category ' + key.slice(9) : PAGES[key].group + ', ' + PAGES[key].name);

// All uploaded pictures. With onPick it is a chooser, and also offers the pictures that came with the websites.
export function Pictures({ onPick, landing }) {
  const { data: media, error, loading, reload } = useApi('/admin/media');
  const { data: content } = useApi(onPick ? '/content' : null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({}); // { text, problem }
  const shipped = [...new Set(picturesIn(content))].filter((value) => !value.startsWith('/api/') && (landing || value.startsWith('/')));

  const change = async (work, text) => {
    setBusy(true);
    setMessage({});
    try {
      await work();
      setMessage({ text });
    } catch (failure) {
      setMessage({ text: failure.message, problem: true });
    }
    setBusy(false);
    reload();
  };

  const upload = (files) => change(async () => {
    for (const file of files) {
      const { data } = await api('/admin/media?name=' + encodeURIComponent(file.name.slice(-200)), { method: 'POST', body: await toWebPicture(file) });
      onPick?.(data.url);
    }
  }, files.length > 1 ? 'Pictures added.' : 'Picture added.');

  const replace = (item, file) => change(
    async () => api('/admin/media/' + item.id, { method: 'PUT', body: await toWebPicture(file) }),
    'Picture replaced everywhere it is used.',
  );

  const remove = async (item) => {
    const { isConfirmed } = await Swal.fire({
      titleText: 'Delete ' + item.name + '?', text: 'You cannot undo this.', showCancelButton: true, confirmButtonText: 'Delete',
    });
    if (isConfirmed) change(() => api('/admin/media/' + item.id, { method: 'DELETE' }), 'Picture deleted.');
  };

  const chosen = (event, done) => {
    const files = [...event.target.files];
    event.target.value = '';
    if (files.length) done(files);
  };

  const pick = (url, name) => (
    <button type="button" className="btn btn-primary" onClick={() => onPick(url)}>Use<span className="visually-hidden"> {name}</span></button>
  );

  return (
    <div aria-busy={busy}>
      <label className="btn btn-primary file-button">
        <ImageUp size={17} aria-hidden="true" /> {busy ? 'Working…' : 'Upload a picture'}
        <input type="file" accept="image/*" multiple={!onPick} disabled={busy} onChange={(event) => chosen(event, upload)} />
      </label>
      {message.text && <p role={message.problem ? 'alert' : 'status'} className={message.problem ? 'alert' : undefined}>{message.text}</p>}
      {loading && <p>Loading pictures…</p>}
      {error && <p role="alert">{error.message} <button type="button" className="btn btn-outline-primary btn-sm" onClick={reload}>Try again</button></p>}
      {media?.length === 0 && <p className="text-muted">No pictures uploaded yet.</p>}
      <ul className="media-grid">
        {media?.map((item) => (
          <li key={item.id} className="card">
            <img src={item.url} alt="" loading="lazy" />
            <strong title={item.name}>{item.name}</strong>
            {onPick ? pick(item.url, item.name) : <>
              <small className="text-muted">{Math.ceil(item.bytes / 1024)} KB. {item.used_in.length ? 'Used in: ' + item.used_in.map(place).join('; ') : 'Not used'}</small>
              <div className="d-flex">
                <label className="btn file-button"><RefreshCw size={16} aria-hidden="true" /> Replace<span className="visually-hidden"> {item.name}</span>
                  <input type="file" accept="image/*" disabled={busy} onChange={(event) => chosen(event, ([file]) => replace(item, file))} />
                </label>
                <button type="button" className="btn btn-outline-danger" disabled={busy || item.used_in.length > 0} onClick={() => remove(item)}>
                  <Trash2 size={16} aria-hidden="true" /> Delete<span className="visually-hidden"> {item.name}</span>
                </button>
              </div>
            </>}
          </li>
        ))}
      </ul>
      {shipped.length > 0 && <>
        <h3>Already on the website</h3>
        <ul className="media-grid">
          {shipped.map((value) => (
            <li key={value} className="card">
              <img src={pictureUrl(value)} alt="" loading="lazy" />
              <strong title={value}>{value.split('/').pop()}</strong>
              {pick(value, value.split('/').pop())}
            </li>
          ))}
        </ul>
      </>}
    </div>
  );
}

export default function MediaLibrary() {
  return (
    <section className="container py-3">
      <h1>Pictures</h1>
      <p className="text-muted">Pictures you upload here can be used on every page. Replacing one changes it everywhere it is used, straight away.</p>
      <Pictures />
    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronRight, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { api } from '../../api.js';
import defaults from '../../content.json';
import { useApi } from '../../hooks.js';
import { Fields, MoveButtons } from './Fields.jsx';
import { moved } from './order.js';
import { LANDING_URL, PAGES, blank, missing } from './pages.js';

const when = (value) => new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

// Addresses to offer while typing a link.
function LinkSuggestions({ anchors }) {
  const { data: categories = [] } = useApi('/categories');
  const shop = [
    ['/', 'Shop home page'], ['/shop', 'Choose a shop'], ['/lifestyle', 'Lifestyle'], ['/casual', 'Casual Wear'],
    ['/lifestyle/products/all', 'All Lifestyle products'], ['/casual/products/all', 'All Casual Wear products'], ['/track', 'Track order'],
    ...categories.map(({ section, slug, name }) => ['/' + section + '/products/' + slug, name]),
  ];
  const website = [['index.html', 'Home page'], ['About.html', 'About page'], ...anchors];
  const list = (id, entries) => <datalist id={id}>{entries.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</datalist>;
  return <>{list('store-links', shop)}{list('landing-links', [...website, ...shop])}</>;
}

// Answers the preview window, which asks for the content each time it loads.
function usePreview(name, body) {
  const preview = useRef(null);
  const latest = useRef(body);
  useEffect(() => { latest.current = body; }, [body]);
  useEffect(() => {
    const answer = async ({ origin, source, data }) => {
      if (!preview.current || source !== preview.current || data?.upod !== 'preview-ready') return;
      if (![window.location.origin, LANDING_URL].includes(origin)) return;
      const { data: pages } = await api('/content').catch(() => ({ data: {} }));
      source.postMessage({ upod: 'preview', pages: { ...pages, [name]: latest.current } }, origin);
    };
    window.addEventListener('message', answer);
    return () => window.removeEventListener('message', answer);
  }, [name]);
  return (url) => { preview.current = window.open(url, 'upod-preview'); };
}

// Leaving for another admin page keeps the work as a draft. Closing the tab asks first.
function useKeepWork(path, unsaved) {
  const work = useRef(null);
  useEffect(() => { work.current = unsaved; }, [unsaved]);
  useEffect(() => {
    const warn = (event) => { if (work.current) event.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      if (work.current) api(path, { method: 'PUT', body: work.current }).catch(() => {});
    };
  }, [path]);
}

function Editor({ name, page, saved, reload }) {
  const { sections: designs, fixed, landing } = page;
  const path = '/admin/content/' + name;
  const [body, setBody] = useState(saved.body ?? defaults[name] ?? { sections: [] });
  const [dirty, setDirty] = useState(false);
  const [open, setOpen] = useState(fixed ? body.sections.map(({ id }) => id) : []);
  const [adding, setAdding] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({}); // { text, problem }
  const openPreview = usePreview(name, body);
  useKeepWork(path, dirty ? body : null);

  const { sections } = body;
  const draft = Boolean(saved.versions.length) && !saved.versions[0].published_at;
  const earlier = saved.versions.filter((version) => version.published_at).slice(draft ? 0 : 1);
  const design = (section) => designs[section.type] ?? { name: section.type, fields: {} };

  const change = (next) => {
    setBody({ sections: next });
    setDirty(true);
    setMessage({});
  };
  const edit = (id, next) => change(sections.map((section) => (section.id === id ? next : section)));
  const toggle = (id) => setOpen((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));

  const add = () => {
    const id = adding.toLowerCase() + '-' + crypto.randomUUID().slice(0, 6);
    change([...sections, { id, type: adding, visible: true, ...blank(designs[adding].fields) }]);
    toggle(id);
    setAdding('');
  };

  const remove = async (section) => {
    const { isConfirmed } = await Swal.fire({
      titleText: `Delete the section “${design(section).name}”?`,
      text: 'Visitors see it until you publish. You can bring it back from an earlier version.',
      showCancelButton: true, confirmButtonText: 'Delete',
    });
    if (isConfirmed) change(sections.filter(({ id }) => id !== section.id));
  };

  const run = async (work, text) => {
    setBusy(true);
    setMessage({});
    try {
      await work();
      setMessage({ text });
    } catch (failure) {
      setMessage({ text: failure.message, problem: true });
    }
    setBusy(false);
  };

  const save = async () => {
    await api(path, { method: 'PUT', body });
    setDirty(false);
  };

  const publish = () => {
    const gaps = sections.filter(({ visible }) => visible).flatMap((section) => missing(design(section).fields, section, [design(section).name]));
    if (gaps.length) {
      const more = gaps.length > 5 ? `; and ${gaps.length - 5} more` : '';
      setMessage({ text: `Fill these in before you publish: ${gaps.slice(0, 5).join('; ')}${more}.`, problem: true });
      return;
    }
    run(async () => {
      await save();
      await api(path + '/publish', { method: 'POST' });
      await reload();
    }, 'Published. Visitors now see this version.');
  };

  const discard = async () => {
    const { isConfirmed } = await Swal.fire({
      titleText: 'Discard your changes?', text: 'The page goes back to what visitors see now.', showCancelButton: true, confirmButtonText: 'Discard changes',
    });
    if (!isConfirmed) return;
    run(async () => {
      await api(path + '/draft', { method: 'DELETE' });
      const fresh = await reload();
      setBody(fresh.body ?? defaults[name]);
      setDirty(false);
    }, 'Your changes were discarded.');
  };

  const restore = (id) => run(async () => {
    const { data } = await api(path + '/versions/' + id);
    setBody(data);
    setDirty(true);
  }, 'This is the earlier version. Publish it to bring it back.');

  const preview = () => openPreview((landing ? LANDING_URL : '') + page.path.replace(/(#.*)?$/, '?preview$1'));
  const addable = Object.entries(designs).filter(([type, { many }]) => many || !sections.some((section) => section.type === type));

  return (
    <div aria-busy={busy}>
      <LinkSuggestions anchors={landing ? sections.map((section) => ['#' + section.id, 'Section: ' + design(section).name]) : []} />
      <div className="content-actions">
        <span className={'badge ' + (dirty || draft ? 'bg-warning' : 'bg-success')}>
          {dirty ? 'Changes not saved' : draft ? 'Draft saved, not published' : 'Published'}
        </span>
        <div className="d-flex">
          <button type="button" className="btn" onClick={preview}>Preview</button>
          <button type="button" className="btn" disabled={busy || !dirty} onClick={() => run(async () => { await save(); await reload(); }, 'Draft saved. Visitors do not see it yet.')}>Save draft</button>
          {(dirty || draft) && <button type="button" className="btn btn-outline-danger" disabled={busy} onClick={discard}>Discard changes</button>}
          <button type="button" className="btn btn-primary" disabled={busy || !(dirty || draft)} onClick={publish}>Publish</button>
        </div>
        {message.text && <p role={message.problem ? 'alert' : 'status'} className={message.problem ? 'alert' : undefined}>{message.text}</p>}
      </div>

      <ol className="content-sections">
        {sections.map((section, index) => {
          const { name: title, fields, hint } = design(section);
          const shown = open.includes(section.id);
          const about = (section.heading || section.name || '').replaceAll('*', '');
          return (
            <li key={section.id} className={'card' + (section.visible ? '' : ' section-hidden')}>
              <div className="section-bar">
                <button type="button" className="section-toggle" aria-expanded={shown} onClick={() => toggle(section.id)}>
                  {shown ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                  <strong>{title}</strong>
                  {about && about !== title && <small className="text-muted">{about}</small>}
                  {!section.visible && <span className="badge">Hidden</span>}
                </button>
                {!fixed && <div className="d-flex">
                  <MoveButtons name={title} index={index} count={sections.length} onMove={(to) => change(moved(sections, index, to))} />
                  <button type="button" className="btn" aria-label={(section.visible ? 'Hide ' : 'Show ') + title}
                    onClick={() => edit(section.id, { ...section, visible: !section.visible })}>
                    {section.visible ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
                  </button>
                  <button type="button" className="btn btn-outline-danger" aria-label={'Delete ' + title} onClick={() => remove(section)}>
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>}
              </div>
              {shown && <div className="card-body">
                {hint && <p className="text-muted">{hint}</p>}
                <Fields id={section.id} fields={fields} value={section} landing={landing} onChange={(next) => edit(section.id, next)} />
              </div>}
            </li>
          );
        })}
      </ol>

      {!fixed && <div className="d-flex align-items-center add-section">
        <label className="form-label" htmlFor="add-section">Add a section</label>
        <select id="add-section" className="form-select w-auto" value={adding} onChange={(event) => setAdding(event.target.value)}>
          <option value="">Choose a design</option>
          {addable.map(([type, { name: title }]) => <option key={type} value={type}>{title}</option>)}
        </select>
        <button type="button" className="btn" disabled={!adding} onClick={add}><Plus size={16} aria-hidden="true" /> Add section</button>
      </div>}

      {earlier.length > 0 && <details className="content-versions">
        <summary>Earlier versions</summary>
        <ul>
          {earlier.map((version) => (
            <li key={version.id} className="d-flex align-items-center">
              {when(version.published_at)}
              <button type="button" className="btn" disabled={busy} onClick={() => restore(version.id)}>
                Open<span className="visually-hidden"> the version of {when(version.published_at)}</span>
              </button>
            </li>
          ))}
        </ul>
      </details>}
    </div>
  );
}

export default function ContentEditor() {
  const { page: name } = useParams();
  const page = Object.hasOwn(PAGES, name) ? PAGES[name] : null;
  const [state, setState] = useState({}); // { name, data } or { name, error }

  const load = useCallback(async () => {
    const { data } = await api('/admin/content/' + name);
    setState({ name, data });
    return data;
  }, [name]);
  useEffect(() => {
    if (page) load().catch((error) => setState({ name, error }));
  }, [load, name, page]);

  const { data, error } = state.name === name ? state : {};
  return (
    <section className="container py-3">
      <Link className="ui-link" to="/admin/content"><ArrowLeft size={16} aria-hidden="true" /> All pages</Link>
      <h1>{page ? page.group + ': ' + page.name : 'Page not found'}</h1>
      {page && !data && !error && <p>Loading page…</p>}
      {error && <p role="alert">{error.message}</p>}
      {page && data && <Editor key={name} name={name} page={page} saved={data} reload={load} />}
    </section>
  );
}

import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { moved } from './order.js';
import { Pictures } from './MediaLibrary.jsx';
import { blank, pictureUrl } from './pages.js';

export function MoveButtons({ name, index, count, onMove, disabled }) {
  return (
    <>
      <button type="button" className="btn" disabled={disabled || index === 0} aria-label={'Move ' + name + ' up'} onClick={() => onMove(index - 1)}>
        <ArrowUp size={16} aria-hidden="true" />
      </button>
      <button type="button" className="btn" disabled={disabled || index === count - 1} aria-label={'Move ' + name + ' down'} onClick={() => onMove(index + 1)}>
        <ArrowDown size={16} aria-hidden="true" />
      </button>
    </>
  );
}

export function ImageField({ id, label, value, optional, landing, onChange }) {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="image-field">
      <span className="form-label" id={id}>{label}</span>
      <div className="d-flex align-items-center">
        {value ? <img src={pictureUrl(value)} alt="" /> : <span className="text-muted">No picture</span>}
        <button type="button" className="btn" aria-describedby={id} onClick={() => { setOpen(true); dialog.current.showModal(); }}>
          {value ? 'Change picture' : 'Choose picture'}
        </button>
        {optional && value && <button type="button" className="btn btn-outline-danger" aria-describedby={id} onClick={() => onChange('')}>Remove picture</button>}
      </div>
      <dialog ref={dialog} className="picture-dialog" aria-label={'Choose a picture: ' + label} onClose={() => setOpen(false)}>
        <div className="d-flex justify-content-between align-items-center">
          <h2>Choose a picture</h2>
          <button type="button" className="btn" onClick={() => dialog.current.close()}>Close</button>
        </div>
        {open && <Pictures landing={landing} onPick={(url) => { onChange(url); dialog.current.close(); }} />}
      </dialog>
    </div>
  );
}

function ListField({ id, field: { label, entry, fields }, value, landing, onChange }) {
  return (
    <fieldset className="size-editor">
      <legend className="form-label">{label}</legend>
      {value.map((item, index) => {
        const name = entry + ' ' + (index + 1);
        return (
          <fieldset className="list-entry" key={index}>
            <legend>{name}</legend>
            <Fields id={id + '-' + index} fields={fields} value={item} landing={landing}
              onChange={(next) => onChange(value.map((old, at) => (at === index ? next : old)))} />
            <div className="d-flex">
              <MoveButtons name={name} index={index} count={value.length} onMove={(to) => onChange(moved(value, index, to))} />
              <button type="button" className="btn btn-outline-danger" aria-label={'Delete ' + name} onClick={() => onChange(value.filter((_, at) => at !== index))}>
                <Trash2 size={16} aria-hidden="true" /> Delete
              </button>
            </div>
          </fieldset>
        );
      })}
      <button type="button" className="btn" onClick={() => onChange([...value, blank(fields)])}>
        <Plus size={16} aria-hidden="true" /> Add {entry.toLowerCase()}
      </button>
    </fieldset>
  );
}

// Draws the inputs for a set of fields from pages.js.
export function Fields({ id, fields, value, landing, onChange }) {
  return Object.entries(fields).map(([key, field]) => {
    const { kind, label, options, optional, hint } = field;
    const own = id + '-' + key;
    const set = (next) => onChange({ ...value, [key]: next });
    if (kind === 'list') return <ListField key={key} id={own} field={field} value={value[key] ?? []} landing={landing} onChange={set} />;
    if (kind === 'image') return <ImageField key={key} id={own} label={label} value={value[key]} optional={optional} landing={landing} onChange={set} />;
    const input = {
      id: own, value: value[key] ?? '', onChange: (event) => set(event.target.value), 'aria-describedby': hint ? own + '-hint' : undefined,
    };
    return (
      <div className="content-field" key={key}>
        <label className="form-label" htmlFor={own}>{label}{optional && ' (optional)'}</label>
        {kind === 'choice' && <select className="form-select" {...input}>
          {Object.entries(options).map(([option, name]) => <option key={option} value={option}>{name}</option>)}
        </select>}
        {kind === 'long' && <textarea className="form-control" maxLength={5000} rows={Math.min(8, Math.max(2, Math.ceil(input.value.length / 80)))} {...input} />}
        {['text', 'link'].includes(kind) && <input className="form-control" type="text" maxLength={1000}
          list={kind === 'link' ? (landing ? 'landing-links' : 'store-links') : undefined} {...input} />}
        {hint && <small id={own + '-hint'} className="text-muted">{hint}</small>}
      </div>
    );
  });
}

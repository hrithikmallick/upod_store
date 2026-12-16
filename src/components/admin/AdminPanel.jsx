import { createElement, useState, useEffect } from 'react';
import { ArrowUpRight, Boxes, ClipboardList, Eye, EyeOff, Image, Layers, LogOut, Mail, PanelsTopLeft } from 'lucide-react';
import { Link, NavLink, Outlet, useMatch } from 'react-router-dom';
import { api } from '../../api.js';
import { StatePanel } from '../ShopUI.jsx';
import './admin.css';

const SECTIONS = [
  { to: '/admin/products', name: 'Product List', icon: Boxes, description: 'Manage product details, photos, prices and stock.' },
  { to: '/admin/orders', name: 'Go to Order List', icon: ClipboardList, description: 'Review orders and update fulfilment and payment status.' },
  { to: '/admin/categories', name: 'Categories', icon: Layers, description: 'Organise the collections shoppers browse.' },
  { to: '/admin/content', name: 'Website content', icon: PanelsTopLeft, description: 'Change the texts, sections, menus and contact details of both websites.' },
  { to: '/admin/media', name: 'Pictures', icon: Image, description: 'Upload, replace and delete the pictures used on the websites.' },
  { to: '/admin/messages', name: 'Contact messages', icon: Mail, description: 'Read messages received through the contact form.' },
];

function AdminLogin({ notice, onLoginSuccess }) {
  const [key, setKey] = useState('');
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api('/admin/session', { method: 'POST', body: { key } });
      onLoginSuccess();
    } catch (failure) {
      setError(failure.status === 401 ? 'That access key is not correct.' : failure.message);
      setLoading(false);
    }
  }

  return (
    <main className="admin-login">
      <div className="login-card">
        <Link to="/" className="brand-wordmark">UPODHOUKON<span aria-hidden="true">.</span></Link>
        <h1>Store admin</h1>
        <p>Enter your staff access key to manage the shop.</p>
        {(error || notice) && <p className="shop-notice notice-error" role="alert" id="admin-login-error">{error || notice}</p>}
        <form onSubmit={handleLogin} aria-busy={loading}>
          <label htmlFor="admin-key">Access key:</label>
          <div className="login-input">
            <input id="admin-key" type={visible ? 'text' : 'password'} value={key}
              onChange={(event) => { setKey(event.target.value); setError(''); }}
              autoComplete="current-password" spellCheck={false} aria-invalid={Boolean(error)}
              aria-describedby={error || notice ? 'admin-login-error' : undefined} required />
            <button type="button" className="icon-button" aria-label={visible ? 'Hide key' : 'Show key'}
              onClick={() => setVisible((previous) => !previous)}>
              {visible ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
            </button>
          </div>
          <button type="submit" className="ui-button ui-primary full-width" disabled={loading || !key}>
            {loading ? 'Signing in…' : 'Login'}
          </button>
        </form>
        <Link className="ui-link" to="/">Return to the shop <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </div>
    </main>
  );
}

function AdminPanel({ onLogout, notice }) {
  const overview = useMatch({ path: '/admin', end: true });
  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-content">Skip to admin content</a>
      <header className="admin-top">
        <NavLink to="/admin" className="brand-wordmark">UPODHOUKON<span aria-hidden="true">.</span></NavLink>
        <button type="button" className="ui-button ui-secondary" onClick={onLogout}><LogOut size={17} aria-hidden="true" /> Logout</button>
      </header>
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <h1>Admin Panel</h1>
          <nav aria-label="Admin">
            {SECTIONS.map(({ to, name, icon: Icon }) => (
              <NavLink key={to} to={to}>{createElement(Icon, { size: 18, 'aria-hidden': true })}{name}</NavLink>
            ))}
            <Link to="/"><ArrowUpRight size={18} aria-hidden="true" /> View store</Link>
          </nav>
        </aside>
        <main id="admin-content" className="admin-content" tabIndex={-1}>
          {notice && <p role="alert" className="shop-notice notice-error">{notice}</p>}
          {overview && <section className="admin-overview" aria-labelledby="admin-overview-title">
            <h2 id="admin-overview-title">Manage your store</h2>
            <div className="admin-overview-grid">
              {SECTIONS.map(({ to, name, description, icon: Icon }) => (
                <Link className="admin-overview-card" key={to} to={to}>
                  {createElement(Icon, { size: 24, 'aria-hidden': true })}<h3>{name}</h3><p>{description}</p>
                </Link>
              ))}
            </div>
          </section>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

const AdminApp = () => {
  const [session, setSession] = useState('checking'); // checking | in | out | expired
  const [notice, setNotice] = useState('');

  useEffect(() => {
    // api.js reports every 401 from an admin endpoint, including a session that expires mid-use
    const signedOut = () => setSession((previous) => ['in', 'expired'].includes(previous) ? 'expired' : 'out');
    localStorage.removeItem('adminSession'); // left behind by older versions
    window.addEventListener('upod:signed-out', signedOut);
    api('/admin/session').then(
      () => setSession('in'),
      (error) => {
        if (error.status !== 401) setNotice(error.message);
        setSession('out');
      },
    );
    return () => window.removeEventListener('upod:signed-out', signedOut);
  }, []);

  const handleLogout = async () => {
    try {
      await api('/admin/session', { method: 'DELETE' });
      setNotice('');
      setSession('out');
    } catch (error) {
      setNotice(error.message);
    }
  };

  if (session === 'checking') {
    return <main className="admin-login"><StatePanel kind="loading" title="Checking your session…" /></main>;
  }

  return session === 'in'
    ? <AdminPanel notice={notice} onLogout={handleLogout} />
    : <AdminLogin notice={session === 'expired' ? 'Your session has ended. Please sign in again.' : notice}
        onLoginSuccess={() => { setNotice(''); setSession('in'); }} />;
};

export default AdminApp;

import { useState, useEffect } from 'react';

import { api } from "../../api.js";
import { Outlet, Link } from "react-router-dom";

const AdminLogin = ({ notice, onLoginSuccess }) => {
  const [key, setKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(notice);

  const handleLogin = async (event) => {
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
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      backgroundColor: '#f5f5f5',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '400px',
        maxWidth: '90%'
      }}>
        <h2 style={{ 
          textAlign: 'center', 
          marginBottom: '30px',
          color: '#333',
          fontWeight: 'bold'
        }}>
          Admin Login
        </h2>
        
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '20px' }}>
            <label htmlFor="admin-key" style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '500',
              color: '#555'
            }}>
              Access key:
            </label>
            <input
              type="password"
              id="admin-key"
              autoComplete="current-password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="Enter your access key"
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.3s',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#007bff'}
              onBlur={(e) => e.target.style.borderColor = '#ddd'}
            />
          </div>
          
          {error && (
            <div role="alert" style={{ 
              color: '#dc3545', 
              marginBottom: '20px',
              textAlign: 'center',
              padding: '10px',
              backgroundColor: '#f8d7da',
              border: '1px solid #f5c6cb',
              borderRadius: '4px',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}
          
          <button
            type="submit"
            disabled={loading || !key}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: loading || !key ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: loading || !key ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s',
              outline: 'none'
            }}
            onMouseOver={(e) => {
              if (!loading && key) {
                e.target.style.backgroundColor = '#0056b3';
              }
            }}
            onMouseOut={(e) => {
              if (!loading && key) {
                e.target.style.backgroundColor = '#007bff';
              }
            }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

const AdminPanel = ({ onLogout }) => {
  return (
    <div style={{ padding: "20px", fontFamily: 'Arial, sans-serif' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '20px',
        padding: '15px',
        backgroundColor: '#f8f9fa',
        borderRadius: '6px',
        border: '1px solid #dee2e6'
      }}>
        <h2 style={{ margin: '0', color: '#333' }}>Admin Panel</h2>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <span style={{ 
            marginRight: '15px', 
            color: '#666',
            fontSize: '14px'
          }}>
            Welcome, <strong>Admin</strong>
          </span>
          <button 
            onClick={onLogout}
            style={{
              padding: '8px 16px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'background-color 0.3s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#c82333'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#dc3545'}
          >
            Logout
          </button>
        </div>
      </div>
      
      <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
        <Link 
          to="/admin/products" 
          style={{ 
            marginRight: '10px',
            color: '#007bff',
            textDecoration: 'none',
            fontWeight: '500'
          }}
          onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
          onMouseOut={(e) => e.target.style.textDecoration = 'none'}
        >
          Product List
        </Link>
        <span style={{ margin: '0 10px', color: '#666' }}>|</span>
        <Link 
          to="/admin/orders" 
          style={{ 
            marginLeft: '10px',
            color: '#007bff',
            textDecoration: 'none',
            fontWeight: '500'
          }}
          onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
          onMouseOut={(e) => e.target.style.textDecoration = 'none'}
        >
          Go to Order List
        </Link>
        <Link to="/admin/categories">Categories</Link>
        <Link to="/admin/messages">Contact messages</Link>
      </nav>
      
      <hr style={{ 
        border: 'none', 
        borderTop: '1px solid #dee2e6', 
        margin: '20px 0' 
      }} />
      
      <div style={{ 
        marginTop: '20px',
        padding: '20px',
        backgroundColor: '#fff',
        border: '1px solid #dee2e6',
        borderRadius: '6px'
      }}>
        {/* Your Outlet content will render here */}
        <Outlet />
      </div>
    </div>
  );
};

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

  // Loading state
  if (session === 'checking') {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{
          textAlign: 'center',
          padding: '20px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #007bff',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 15px'
          }}></div>
          <div style={{ color: '#666' }}>Checking session...</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Add CSS for spinner animation */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      
      {session === 'in' ? (
        <>
          {notice && <p role="alert">{notice}</p>}
          <AdminPanel onLogout={handleLogout} />
        </>
      ) : (
        <AdminLogin
          notice={session === 'expired' ? 'Your session has ended. Please sign in again.' : notice}
          onLoginSuccess={() => {
            setNotice('');
            setSession('in');
          }}
        />
      )}
    </div>
  );
};

export default AdminApp;

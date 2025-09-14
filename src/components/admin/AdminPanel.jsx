import React, { useState, useEffect } from 'react';

// Note: In a real React Router environment, you would import these:
import { Outlet, Link } from "react-router-dom";

const AdminLogin = ({ onLoginSuccess }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!phone || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost/upod/api/adminlogin.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone, password })
      });

      const data = await response.json();

      if (data.status === 'success') {
        // Store admin session in localStorage
        const adminData = { phone, loginTime: Date.now() };
        localStorage.setItem('adminSession', JSON.stringify(adminData));
        onLoginSuccess(adminData);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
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
        
        <div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '500',
              color: '#555'
            }}>
              Phone:
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter your phone number"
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
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ 
              display: 'block', 
              marginBottom: '8px',
              fontWeight: '500',
              color: '#555'
            }}>
              Password:
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Enter your password"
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
            <div style={{ 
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
            onClick={handleLogin}
            disabled={loading || !phone || !password}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: loading || !phone || !password ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: loading || !phone || !password ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s',
              outline: 'none'
            }}
            onMouseOver={(e) => {
              if (!loading && phone && password) {
                e.target.style.backgroundColor = '#0056b3';
              }
            }}
            onMouseOut={(e) => {
              if (!loading && phone && password) {
                e.target.style.backgroundColor = '#007bff';
              }
            }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminPanel = ({ adminData, onLogout }) => {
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
            Welcome, <strong>{adminData.phone}</strong>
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
      
      <nav style={{ marginBottom: '20px' }}>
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
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for existing admin session
    const checkAdminSession = () => {
      try {
        const storedSession = localStorage.getItem('adminSession');
        
        if (storedSession) {
          const sessionData = JSON.parse(storedSession);
          
          // Optional: Check if session is not too old (e.g., 24 hours)
          // You can remove this check if you want permanent sessions
          const sessionAge = Date.now() - sessionData.loginTime;
          const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
          
          if (sessionAge < maxAge) {
            console.log('Valid admin session found, auto-login...');
            setAdminData(sessionData);
            setIsLoggedIn(true);
          } else {
            console.log('Admin session expired, removing...');
            localStorage.removeItem('adminSession');
          }
        } else {
          console.log('No admin session found');
        }
      } catch (error) {
        console.error('Error checking admin session:', error);
        localStorage.removeItem('adminSession');
      } finally {
        setLoading(false);
      }
    };

    checkAdminSession();
  }, []);

  const handleLoginSuccess = (data) => {
    console.log('Admin login successful:', data);
    setAdminData(data);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    console.log('Admin logout');
    localStorage.removeItem('adminSession');
    setAdminData(null);
    setIsLoggedIn(false);
  };

  // Loading state
  if (loading) {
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
      
      {isLoggedIn ? (
        <AdminPanel adminData={adminData} onLogout={handleLogout} />
      ) : (
        <AdminLogin onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
};

export default AdminApp;
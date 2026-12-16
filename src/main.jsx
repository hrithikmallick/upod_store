import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { loadContent } from './content.js';
import './index.css';
import './store.css';

const root = createRoot(document.getElementById('root'));
loadContent().then(() => root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
));

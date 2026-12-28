import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.js';
import { addFonts } from './styles/fonts.js';
import './styles/tokens.css';
import './styles/odoo.css';

window.__deckErrors = [];
window.addEventListener('error', (e) => window.__deckErrors.push(String(e.message)));
window.addEventListener('unhandledrejection', (e) => window.__deckErrors.push(String((e.reason && e.reason.message) || e.reason)));
if (process.env.NODE_ENV !== 'production') { const say = console.error; console.error = (...a) => { window.__deckErrors.push('console: ' + a.map(String).join(' ').slice(0, 300)); say(...a); }; } // tools/check.mjs reads them
addFonts();
createRoot(document.querySelector('#app')).render(<StrictMode><App /></StrictMode>);

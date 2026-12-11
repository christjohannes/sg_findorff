import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Reihenfolge wichtig: erst Team-CSS, dann meine Abweichungen, dann das Projekt
import './styles/base.css';     // Kopie aus _kern-kontext/css/base.css
import './styles/eigene.css';   // Kopie aus C:\Users\Christ.Jo\.claude\ddj\eigene.css
import './app.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

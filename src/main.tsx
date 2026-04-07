import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from './design-tokens/ThemeProvider';
import App from './App';
import './styles/tailwind.css';

// Ensure theme is applied before first paint
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found. Make sure index.html has a <div id="root"></div>');
}

// Apply theme to document body on mount
const applyThemeToBody = () => {
  const theme = localStorage.getItem('theme') || 
                (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.body.classList.toggle('dark', theme === 'dark');
};

// Apply theme immediately before render
applyThemeToBody();

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
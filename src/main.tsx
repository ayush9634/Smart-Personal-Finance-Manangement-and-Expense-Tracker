import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

console.info('[App] Bootstrapping');

window.addEventListener('error', (e) => {
  console.error('[GlobalError]', e.message, e.error);
});
window.addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => {
  console.error('[UnhandledRejection]', e.reason);
});

const rootEl = document.getElementById('root');
if (!rootEl) {
  console.error('[App] Root element not found');
}
try {
  createRoot(rootEl!).render(<App />);
  console.info('[App] Rendered successfully');
} catch (e) {
  console.error('[App] Render error:', e);
}


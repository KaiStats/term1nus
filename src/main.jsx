import React from 'react'
import ReactDOM from 'react-dom/client'
import * as Sentry from "@sentry/react"
import { onCLS, onFID, onFCP, onLCP, onTTFB } from 'web-vitals'
import App from '@/App.jsx'
import ErrorBoundary from '@/components/ErrorBoundary'
import '@/index.css'

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN || "",
  environment: "production",
  tracesSampleRate: 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay(),
  ],
  beforeSend(event) {
    if (import.meta.env.MODE === "development") return null;
    const msg = event.exception?.values?.[0]?.value || "";
    if (msg.includes("ws.base44.com")) return null;
    if (msg.includes("WebSocket")) return null;
    return event;
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <Sentry.ErrorBoundary fallback={({ error }) => (
    <div style={{ minHeight: "100vh", background: "#0f1117", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "1rem", color: "#f2f2f4", fontFamily: "Inter, sans-serif", padding: "2rem", textAlign: "center" }}>
      <div style={{ fontSize: 48 }}>⚠️</div>
      <h2 style={{ color: "#d4af37", fontSize: 24, fontWeight: 700 }}>Something went wrong</h2>
      <p style={{ color: "#8b90a8", maxWidth: 400 }}>We've been notified and are looking into it. Please refresh the page.</p>
      <button onClick={() => window.location.reload()} style={{ background: "#d4af37", color: "#0f1117", border: "none", padding: "0.75rem 1.5rem", borderRadius: 8, fontWeight: 600, cursor: "pointer" }}>
        Refresh Page
      </button>
      <p style={{ color: "#4a5068", fontSize: 12 }}>Error: {error?.message}</p>
    </div>
  )}>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </Sentry.ErrorBoundary>
)

const reportWebVital = ({ name, value, rating }) => {
  Sentry.addBreadcrumb({
    category: 'web-vitals',
    message: `${name}: ${Math.round(value)}ms`,
    level: rating === 'good' ? 'info' : rating === 'needs-improvement' ? 'warning' : 'error',
    data: { name, value, rating },
  });
  if (rating === 'poor') {
    Sentry.captureMessage(`Poor ${name}: ${Math.round(value)}ms`, 'warning');
  }
};

Sentry.setContext("device", {
  is_mobile: /Mobi|Android/i.test(navigator.userAgent),
  screen_width: window.screen.width,
  screen_height: window.screen.height,
  pixel_ratio: window.devicePixelRatio,
  viewport_width: window.innerWidth,
  viewport_height: window.innerHeight,
  connection: navigator.connection?.effectiveType || 'unknown',
});
Sentry.setTag('is_mobile', /Mobi|Android/i.test(navigator.userAgent));
Sentry.setTag('browser',
  navigator.userAgent.includes('Safari') && !navigator.userAgent.includes('Chrome')
    ? 'ios_safari' : 'other'
);

onCLS(reportWebVital);
onFID(reportWebVital);
onFCP(reportWebVital);
onLCP(reportWebVital);
onTTFB(reportWebVital);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js');
  });
}
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { SubjectProviderConvex, SubjectProviderFallback } from './contexts/SubjectContext';
import App from './App.jsx';
import './styles/index.css';

const convexUrl = import.meta.env.VITE_CONVEX_URL;
const convexClient = convexUrl ? new ConvexReactClient(convexUrl) : null;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {convexClient ? (
        <ConvexProvider client={convexClient}>
          <SubjectProviderConvex>
            <App />
          </SubjectProviderConvex>
        </ConvexProvider>
      ) : (
        <SubjectProviderFallback>
          <App />
        </SubjectProviderFallback>
      )}
    </BrowserRouter>
  </StrictMode>
);

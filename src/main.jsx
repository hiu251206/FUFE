import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConvexReactClient } from 'convex/react';
import { ConvexAuthProvider } from '@convex-dev/auth/react';
import { AuthProviderConvex, AuthProviderFallback } from './contexts/AuthContext';
import { SubjectProviderConvex, SubjectProviderFallback } from './contexts/SubjectContext';
import { LanguageProvider } from './contexts/LanguageContext';
import App from './App.jsx';
import './styles/index.css';

const convexUrl = import.meta.env.VITE_CONVEX_URL;
const convexClient = convexUrl ? new ConvexReactClient(convexUrl) : null;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        {convexClient ? (
          <ConvexAuthProvider client={convexClient}>
            <AuthProviderConvex>
              <SubjectProviderConvex>
                <App />
              </SubjectProviderConvex>
            </AuthProviderConvex>
          </ConvexAuthProvider>
        ) : (
          <AuthProviderFallback>
            <SubjectProviderFallback>
              <App />
            </SubjectProviderFallback>
          </AuthProviderFallback>
        )}
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>
);

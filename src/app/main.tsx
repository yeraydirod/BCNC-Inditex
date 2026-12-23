import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/shared/ui/styles/reset.css';
import '@/shared/ui/styles/tokens.css';
import { RouterProvider } from 'react-router/dom';
import { AppProviders } from './AppProviders';
import { createAppDependencies } from './createAppDependencies';
import { createAppRouter } from './router';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element #root not found');
}

const dependencies = createAppDependencies();

createRoot(container).render(
  <StrictMode>
    <AppProviders {...dependencies}>
      <RouterProvider router={createAppRouter(import.meta.env.BASE_URL, dependencies)} />
    </AppProviders>
  </StrictMode>,
);

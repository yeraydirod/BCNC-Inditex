import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/shared/ui/styles/reset.css';
import '@/shared/ui/styles/tokens.css';
import { RouterProvider } from 'react-router/dom';
import { createAppRouter } from './router';

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root element #root not found');
}

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={createAppRouter(import.meta.env.BASE_URL)} />
  </StrictMode>,
);

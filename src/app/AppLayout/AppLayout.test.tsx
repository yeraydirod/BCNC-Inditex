import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createDeferred } from '@tests/utils/deferred';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { AppLayout } from './AppLayout';

describe('AppLayout', () => {
  it('renders the header and the content of the active route', () => {
    renderWithRouter(<AppLayout />, {
      routes: [
        { element: <AppLayout />, children: [{ path: '/', element: <p>route content</p> }] },
      ],
    });

    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('main')).toHaveTextContent('route content');
  });

  it('shows the navigation indicator while a navigation is pending and hides it afterwards', async () => {
    const loader = createDeferred<null>();
    const { router } = renderWithRouter(<AppLayout />, {
      routes: [
        {
          element: <AppLayout />,
          children: [
            { path: '/', element: <p>home</p> },
            { path: '/slow', element: <p>slow</p>, loader: () => loader.promise },
          ],
        },
      ],
    });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    await act(async () => {
      void router.navigate('/slow');
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Loading');
    });

    await act(async () => {
      loader.resolve(null);
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(screen.getByRole('status')).toBeEmptyDOMElement();
    });
    expect(screen.getByRole('main')).toHaveTextContent('slow');
  });
});

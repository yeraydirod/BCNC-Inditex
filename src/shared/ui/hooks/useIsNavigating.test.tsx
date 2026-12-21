import { act, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createDeferred } from '@tests/utils/deferred';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { useIsNavigating } from './useIsNavigating';

function Probe() {
  return <p data-testid="navigating">{String(useIsNavigating())}</p>;
}

describe('useIsNavigating', () => {
  it('is false when no navigation is in progress', () => {
    renderWithRouter(<Probe />);

    expect(screen.getByTestId('navigating')).toHaveTextContent('false');
  });

  it('is true while a navigation waits for its loader and false once it finishes', async () => {
    const loader = createDeferred<null>();
    const { router } = renderWithRouter(<Probe />, {
      routes: [
        { path: '/', element: <Probe /> },
        { path: '/slow', element: <Probe />, loader: () => loader.promise },
      ],
    });

    await act(async () => {
      void router.navigate('/slow');
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(screen.getByTestId('navigating')).toHaveTextContent('true');
    });

    await act(async () => {
      loader.resolve(null);
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(screen.getByTestId('navigating')).toHaveTextContent('false');
    });
  });
});

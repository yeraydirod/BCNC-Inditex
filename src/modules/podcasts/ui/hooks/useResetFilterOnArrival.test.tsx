import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Outlet, createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { describe, expect, it } from 'vitest';
import { PodcastFilterProvider } from '@/modules/podcasts/ui/context/PodcastFilterProvider';
import { usePodcastFilterState } from '@/modules/podcasts/ui/context/usePodcastFilterState';
import { useResetFilterOnArrival } from './useResetFilterOnArrival';

function Layout() {
  const { query, setQuery } = usePodcastFilterState();
  return (
    <>
      <output aria-label="filter">{query}</output>
      <button
        type="button"
        onClick={() => {
          setQuery('npr');
        }}
      >
        seed
      </button>
      <Outlet />
    </>
  );
}

function List() {
  useResetFilterOnArrival();
  return <p>list</p>;
}

function setup() {
  const router = createMemoryRouter([
    {
      element: <Layout />,
      children: [
        { path: '/', element: <List /> },
        { path: '/other', element: <p>other</p> },
      ],
    },
  ]);
  render(
    <PodcastFilterProvider>
      <RouterProvider router={router} />
    </PodcastFilterProvider>,
  );
  return router;
}

describe('useResetFilterOnArrival', () => {
  it('clears the filter when the list is reached by a link (PUSH)', async () => {
    const user = userEvent.setup();
    const router = setup();
    await user.click(await screen.findByRole('button', { name: 'seed' }));
    expect(screen.getByLabelText('filter')).toHaveTextContent('npr');
    await router.navigate('/other');
    await screen.findByText('other');

    await router.navigate('/');

    await screen.findByText('list');
    expect(screen.getByLabelText('filter')).toBeEmptyDOMElement();
  });

  it('keeps the filter when the list is reached with the back button (POP)', async () => {
    const user = userEvent.setup();
    const router = setup();
    await user.click(await screen.findByRole('button', { name: 'seed' }));
    await router.navigate('/other');
    await screen.findByText('other');

    await router.navigate(-1);

    await screen.findByText('list');
    expect(screen.getByLabelText('filter')).toHaveTextContent('npr');
  });
});

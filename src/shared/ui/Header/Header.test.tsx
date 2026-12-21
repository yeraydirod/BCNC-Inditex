import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { Header } from './Header';

describe('Header', () => {
  it('renders the title as a link to the home page', () => {
    renderWithRouter(<Header title="Podcaster" />);

    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', '/');
  });

  it('keeps the link inside the router basename', () => {
    renderWithRouter(<Header title="Podcaster" />, {
      basename: '/BCNC-Inditex/',
      initialEntries: ['/BCNC-Inditex/podcast/1'],
    });

    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute(
      'href',
      '/BCNC-Inditex/',
    );
  });

  it('is exposed as the page banner', () => {
    renderWithRouter(<Header title="Podcaster" />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('renders whatever it receives on the right-hand side', () => {
    renderWithRouter(
      <Header title="Podcaster">
        <span>right slot</span>
      </Header>,
    );

    expect(screen.getByText('right slot')).toBeInTheDocument();
  });
});

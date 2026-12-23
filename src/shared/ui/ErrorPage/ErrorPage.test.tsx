import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { ErrorPage } from './ErrorPage';

describe('ErrorPage', () => {
  it('tells the user that something went wrong', () => {
    renderWithRouter(<ErrorPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Oops' })).toBeInTheDocument();
    expect(
      screen.getByText('The music stopped unexpectedly. Please try again in a moment.'),
    ).toBeInTheDocument();
  });

  it('offers a way back to the home page', () => {
    renderWithRouter(<ErrorPage />);

    expect(screen.getByRole('link', { name: 'GO HOME' })).toHaveAttribute('href', '/');
  });
});

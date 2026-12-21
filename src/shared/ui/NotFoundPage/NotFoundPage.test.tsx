import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { NotFoundPage } from './NotFoundPage';

describe('NotFoundPage', () => {
  it('tells the user the page does not exist', () => {
    renderWithRouter(<NotFoundPage />);

    expect(screen.getByRole('heading', { level: 1, name: '404' })).toBeInTheDocument();
    expect(screen.getByText('This episode wandered off the playlist.')).toBeInTheDocument();
  });

  it('offers a way back to the home page', () => {
    renderWithRouter(<NotFoundPage />);

    expect(screen.getByRole('link', { name: 'GO HOME' })).toHaveAttribute('href', '/');
  });
});

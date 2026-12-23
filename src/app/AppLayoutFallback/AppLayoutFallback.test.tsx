import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { AppLayoutFallback } from './AppLayoutFallback';

describe('AppLayoutFallback', () => {
  it('shows the header with the navigation indicator already active', () => {
    renderWithRouter(<AppLayoutFallback />);

    expect(screen.getByRole('link', { name: 'Podcaster' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });
});

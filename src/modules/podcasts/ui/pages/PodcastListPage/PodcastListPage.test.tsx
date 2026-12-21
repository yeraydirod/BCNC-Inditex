import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { PodcastListPage } from './PodcastListPage';

describe('PodcastListPage (placeholder)', () => {
  it('identifies the view', () => {
    renderWithRouter(<PodcastListPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Podcasts' })).toBeInTheDocument();
  });

  it('links to a sample podcast so the flow can be walked through', () => {
    renderWithRouter(<PodcastListPage />);

    expect(screen.getByRole('link', { name: /sample podcast/i })).toHaveAttribute(
      'href',
      '/podcast/934552872',
    );
  });
});

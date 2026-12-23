import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { PodcastCard } from './PodcastCard';

const podcast = buildPodcast({
  id: '934552872',
  title: 'Switched on Pop',
  author: 'Nate Sloan',
  imageUrl: 'https://example.test/cover.jpg',
});

describe('PodcastCard', () => {
  it('shows the title and the author', () => {
    renderWithRouter(<PodcastCard podcast={podcast} />);

    expect(screen.getByText('Switched on Pop')).toBeInTheDocument();
    expect(screen.getByText('Author: Nate Sloan')).toBeInTheDocument();
  });

  it('is a single link to the podcast detail', () => {
    renderWithRouter(<PodcastCard podcast={podcast} />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/podcast/934552872');
  });

  it('renders a decorative, lazy and fixed-size cover', () => {
    renderWithRouter(<PodcastCard podcast={podcast} />);

    const cover = screen.getByRole('presentation');
    expect(cover).toHaveAttribute('src', 'https://example.test/cover.jpg');
    expect(cover).toHaveAttribute('alt', '');
    expect(cover).toHaveAttribute('loading', 'lazy');
    expect(cover).toHaveAttribute('width', '96');
    expect(cover).toHaveAttribute('height', '96');
  });
});

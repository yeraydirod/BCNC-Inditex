import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { PodcastSidebar } from './PodcastSidebar';

const podcast = {
  title: 'Song Exploder',
  author: 'Hrishikesh Hirway',
  description: 'A podcast where musicians take apart their songs.',
  largeImageUrl: 'https://example.test/big.jpg',
};

describe('PodcastSidebar', () => {
  it('shows the cover, title, author and description', () => {
    renderWithRouter(<PodcastSidebar podcast={podcast} />);

    expect(screen.getByRole('presentation')).toHaveAttribute('src', 'https://example.test/big.jpg');
    expect(screen.getByText('Song Exploder')).toBeInTheDocument();
    expect(screen.getByText('by Hrishikesh Hirway')).toBeInTheDocument();
    expect(screen.getByText('Description:')).toBeInTheDocument();
    expect(
      screen.getByText('A podcast where musicians take apart their songs.'),
    ).toBeInTheDocument();
  });

  it('has no links by default', () => {
    renderWithRouter(<PodcastSidebar podcast={podcast} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('makes the cover, title and author one link when it receives a destination', () => {
    renderWithRouter(<PodcastSidebar podcast={podcast} linkTo="/podcast/42" />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/podcast/42');
    expect(links[0]).toHaveTextContent('Song Exploder');
    expect(links[0]).toHaveTextContent('by Hrishikesh Hirway');
  });
});

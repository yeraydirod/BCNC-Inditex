import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildPodcast } from '@tests/utils/podcastBuilders';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { PodcastGrid } from './PodcastGrid';

describe('PodcastGrid', () => {
  it('renders one list item with a card per podcast', () => {
    const podcasts = [
      buildPodcast({ id: '1', title: 'First' }),
      buildPodcast({ id: '2', title: 'Second' }),
      buildPodcast({ id: '3', title: 'Third' }),
    ];

    renderWithRouter(<PodcastGrid podcasts={podcasts} />);

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items.map((item) => within(item).getByRole('heading').textContent)).toEqual([
      'First',
      'Second',
      'Third',
    ]);
  });

  it('renders an empty list without podcasts', () => {
    renderWithRouter(<PodcastGrid podcasts={[]} />);

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});

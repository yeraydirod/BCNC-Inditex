import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildEpisode } from '@tests/utils/podcastBuilders';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { EpisodeTable } from './EpisodeTable';

describe('EpisodeTable', () => {
  it('has Title, Date and Duration column headers', () => {
    renderWithRouter(<EpisodeTable podcastId="42" episodes={[]} />);

    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Title',
      'Date',
      'Duration',
    ]);
  });

  it('renders one row per episode, in the given order, under the header row', () => {
    renderWithRouter(
      <EpisodeTable
        podcastId="42"
        episodes={[
          buildEpisode({ id: '1', title: 'First' }),
          buildEpisode({ id: '2', title: 'Second' }),
        ]}
      />,
    );

    const [header, ...rows] = screen.getAllByRole('row');
    expect(header).toBeDefined();
    expect(rows.map((row) => within(row).getByRole('link').textContent)).toEqual([
      'First',
      'Second',
    ]);
  });

  it('is named, so assistive technology can announce it', () => {
    renderWithRouter(<EpisodeTable podcastId="42" episodes={[]} />);

    expect(screen.getByRole('table', { name: 'Episodes' })).toBeInTheDocument();
  });
});

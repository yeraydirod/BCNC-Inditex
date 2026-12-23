import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildEpisode } from '@tests/utils/podcastBuilders';
import { renderWithRouter } from '@tests/utils/renderWithRouter';
import { EpisodeRow } from './EpisodeRow';

const episode = buildEpisode({
  id: '555',
  title: 'KT Tunstall - Suddenly I See',
  publishedAt: '2016-03-01T08:00:00Z',
  durationMs: 840_000,
});

function renderRow(ep = episode) {
  return renderWithRouter(
    <table>
      <tbody>
        <EpisodeRow podcastId="42" episode={ep} />
      </tbody>
    </table>,
  );
}

describe('EpisodeRow', () => {
  it('links the title to the episode detail', () => {
    renderRow();

    expect(screen.getByRole('link', { name: 'KT Tunstall - Suddenly I See' })).toHaveAttribute(
      'href',
      '/podcast/42/episode/555',
    );
  });

  it('shows the formatted date and duration in their own cells', () => {
    renderRow();

    const cells = within(screen.getByRole('row')).getAllByRole('cell');
    expect(cells.map((cell) => cell.textContent)).toEqual([
      'KT Tunstall - Suddenly I See',
      '1/3/2016',
      '14:00',
    ]);
  });

  it('shows a dash when the duration is missing', () => {
    renderRow(buildEpisode({ durationMs: null }));

    expect(within(screen.getByRole('row')).getAllByRole('cell')[2]).toHaveTextContent('—');
  });
});

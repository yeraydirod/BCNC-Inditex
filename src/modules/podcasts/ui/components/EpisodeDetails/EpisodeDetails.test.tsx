import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { buildEpisode } from '@tests/utils/podcastBuilders';
import { EpisodeDetails } from './EpisodeDetails';

describe('EpisodeDetails', () => {
  it('shows the episode title as the page heading', () => {
    render(<EpisodeDetails episode={buildEpisode({ title: 'Wilco - Magnetized' })} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Wilco - Magnetized' }),
    ).toBeInTheDocument();
  });

  it('renders the description as interpreted, sanitized HTML', () => {
    render(
      <EpisodeDetails
        episode={buildEpisode({
          description:
            '<p>Sponsored by <a href="https://e.com">Vinyl</a></p><script>alert(1)</script>',
        })}
      />,
    );

    expect(screen.getByRole('link', { name: 'Vinyl' })).toHaveAttribute('href', 'https://e.com');
    expect(screen.queryByText(/<p>/)).not.toBeInTheDocument();
    expect(screen.queryByText(/alert/)).not.toBeInTheDocument();
  });

  it('plays the episode audio with the native player', () => {
    render(
      <EpisodeDetails
        episode={buildEpisode({ title: 'Ep', audioUrl: 'https://cdn.test/ep.mp3' })}
      />,
    );

    expect(screen.getByLabelText('Ep')).toHaveAttribute('src', 'https://cdn.test/ep.mp3');
  });

  it('says there is no audio instead of showing an empty player', () => {
    render(<EpisodeDetails episode={buildEpisode({ title: 'Ep', audioUrl: null })} />);

    expect(screen.getByText('No audio available for this episode')).toBeInTheDocument();
    expect(screen.queryByLabelText('Ep')).not.toBeInTheDocument();
  });
});

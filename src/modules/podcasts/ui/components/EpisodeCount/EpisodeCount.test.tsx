import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EpisodeCount } from './EpisodeCount';

describe('EpisodeCount', () => {
  it('shows the number of episodes as a heading', () => {
    render(<EpisodeCount count={66} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Episodes: 66' })).toBeInTheDocument();
  });
});

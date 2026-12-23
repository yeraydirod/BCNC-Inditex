import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AudioPlayer } from './AudioPlayer';

describe('AudioPlayer', () => {
  it('renders the native player with the given source and labelled by its title', () => {
    render(<AudioPlayer src="https://cdn.test/ep.mp3" label="The year of skeptical listening" />);

    const player = screen.getByLabelText('The year of skeptical listening');
    expect(player.tagName).toBe('AUDIO');
    expect(player).toHaveAttribute('src', 'https://cdn.test/ep.mp3');
    expect(player).toHaveAttribute('controls');
  });

  it('does not download the audio until the user plays it', () => {
    render(<AudioPlayer src="https://cdn.test/ep.mp3" label="x" />);

    expect(screen.getByLabelText('x')).toHaveAttribute('preload', 'none');
  });
});

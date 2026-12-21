import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Greeting } from './Greeting';

describe('Greeting', () => {
  it('renders the name as a heading', () => {
    render(<Greeting name="Podcaster" />);

    expect(screen.getByRole('heading', { name: 'Podcaster' })).toBeInTheDocument();
  });

  it('hides the details until the toggle is pressed', () => {
    render(<Greeting name="Podcaster" />);

    expect(screen.queryByText('Project setup is ready.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show details' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('toggles the details on every press', async () => {
    const user = userEvent.setup();
    render(<Greeting name="Podcaster" />);

    await user.click(screen.getByRole('button', { name: 'Show details' }));
    expect(screen.getByText('Project setup is ready.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hide details' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    await user.click(screen.getByRole('button', { name: 'Hide details' }));
    expect(screen.queryByText('Project setup is ready.')).not.toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResultsBadge } from './ResultsBadge';

describe('ResultsBadge', () => {
  it('shows the number of results', () => {
    render(<ResultsBadge count={100} />);

    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('announces changes politely, saying what the number means', () => {
    render(<ResultsBadge count={7} />);

    const region = screen.getByText('7');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveTextContent('7 results');
  });

  it('shows zero', () => {
    render(<ResultsBadge count={0} />);

    expect(screen.getByText('0')).toBeInTheDocument();
  });
});

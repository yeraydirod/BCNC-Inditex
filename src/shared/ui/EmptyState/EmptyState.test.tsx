import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows the message it receives', () => {
    render(<EmptyState message="No data" />);

    expect(screen.getByText('No data')).toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NavigationIndicator } from './NavigationIndicator';

describe('NavigationIndicator', () => {
  it('keeps an empty status region so assistive technology can announce changes', () => {
    render(<NavigationIndicator isActive={false} />);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('announces that something is loading while active', () => {
    render(<NavigationIndicator isActive />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('removes the announcement when it becomes inactive again', () => {
    const { rerender } = render(<NavigationIndicator isActive />);

    rerender(<NavigationIndicator isActive={false} />);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('accepts a custom label', () => {
    render(<NavigationIndicator isActive label="Cargando" />);

    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  });
});

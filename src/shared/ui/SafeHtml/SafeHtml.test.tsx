import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SafeHtml } from './SafeHtml';

describe('SafeHtml', () => {
  it('renders the HTML interpreted, not as escaped text', () => {
    render(
      <SafeHtml html={'<p>Hello <strong>world</strong> <a href="https://e.com">link</a></p>'} />,
    );

    expect(screen.getByText('world').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: 'link' })).toHaveAttribute('href', 'https://e.com');
    expect(screen.queryByText(/<strong>/)).not.toBeInTheDocument();
  });

  it('never puts scripts or handlers in the page', () => {
    render(
      <SafeHtml
        html={
          '<p>safe</p><script>window.hacked = true</script><img src=x onerror="window.hacked = true">'
        }
      />,
    );

    expect(screen.getByText('safe')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(Reflect.get(window, 'hacked')).toBeUndefined();
  });

  it('forwards the class name to its container', () => {
    render(<SafeHtml html="<p>x</p>" className="custom" data-testid="box" />);

    expect(screen.getByTestId('box')).toHaveClass('custom');
  });
});

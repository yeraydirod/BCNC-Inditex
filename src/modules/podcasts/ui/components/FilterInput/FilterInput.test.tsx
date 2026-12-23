import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FilterInput } from './FilterInput';

describe('FilterInput', () => {
  it('is a labelled text field with a placeholder and the given value', () => {
    render(<FilterInput value="npr" onChange={vi.fn()} />);

    const input = screen.getByRole('textbox', { name: 'Filter podcasts' });
    expect(input).toHaveValue('npr');
    expect(input).toHaveAttribute('placeholder', 'Filter podcasts...');
  });

  it('reports the text on every keystroke', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FilterInput value="" onChange={onChange} />);

    await user.type(screen.getByRole('textbox'), 'ab');

    expect(onChange).toHaveBeenNthCalledWith(1, 'a');
    expect(onChange).toHaveBeenNthCalledWith(2, 'b');
  });
});

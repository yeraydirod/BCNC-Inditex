import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SidebarLayout } from './SidebarLayout';

describe('SidebarLayout', () => {
  it('renders the sidebar before the main content', () => {
    render(
      <SidebarLayout sidebar={<aside>side</aside>}>
        <p>main</p>
      </SidebarLayout>,
    );

    const side = screen.getByText('side');
    const main = screen.getByText('main');
    expect(side.compareDocumentPosition(main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

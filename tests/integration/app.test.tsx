import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';
import { server } from '../msw/server';

describe('App (integration)', () => {
  it('renders the application shell', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Podcaster' })).toBeInTheDocument();
  });

  it('intercepts HTTP calls with the default MSW handlers', async () => {
    const response = await fetch('https://api.example.test/ping');

    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('lets a test override a handler for a single case', async () => {
    server.use(
      http.get('https://api.example.test/ping', () => HttpResponse.json({ status: 'down' })),
    );

    const response = await fetch('https://api.example.test/ping');

    expect(await response.json()).toEqual({ status: 'down' });
  });
});

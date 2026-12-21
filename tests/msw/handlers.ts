import { http, HttpResponse } from 'msw';

/** Default handlers shared by every test. Feature tests add their own with `server.use`. */
export const handlers = [
  http.get('https://api.example.test/ping', () => HttpResponse.json({ status: 'ok' })),
];

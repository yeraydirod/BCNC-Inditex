/** React Router's way to say "this URL has no content": it renders the route's `errorElement`. */
export function notFound(): never {
  // eslint-disable-next-line @typescript-eslint/only-throw-error -- a Response is the router's contract
  throw new Response(null, { status: 404, statusText: 'Not Found' });
}

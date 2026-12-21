import { useNavigation } from 'react-router';

/**
 * Whether a client-side navigation is in progress (the router is loading data for the
 * next location or submitting a form). Isolates the router dependency from the components
 * that only need to know "is something loading?".
 */
export function useIsNavigating(): boolean {
  return useNavigation().state !== 'idle';
}

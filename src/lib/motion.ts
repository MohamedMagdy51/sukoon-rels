import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

// Register once centrally across the entire application
gsap.registerPlugin(useGSAP);

export const MOTION_NO_PREF_QUERY = '(prefers-reduced-motion: no-preference)';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Scrolls to an element while respecting prefers-reduced-motion
 * and moves keyboard focus for screen-reader and keyboard continuity.
 */
export function safeScrollAndFocus(element: HTMLElement | null) {
  if (!element) return;
  const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
  element.scrollIntoView({ behavior, block: 'start' });
  if (!element.hasAttribute('tabindex')) {
    element.setAttribute('tabindex', '-1');
  }
  element.focus({ preventScroll: true });
}

export { gsap, useGSAP };

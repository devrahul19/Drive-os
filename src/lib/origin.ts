import type { MouseEvent } from 'react';
import type { Origin } from '../types';

/** Centre of the tapped element, used as the zoom origin for the screen that opens. */
export function originFrom(e: MouseEvent<HTMLElement>): Origin {
  const r = e.currentTarget.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

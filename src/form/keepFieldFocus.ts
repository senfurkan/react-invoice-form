import type { MouseEvent } from 'react'

/**
 * Keeps the focus in the current field while the mouse presses a button.
 *
 * Otherwise the field loses the focus on mouse down, its error appears and can
 * push the button away from the pointer before mouse up, so the click is lost.
 */
export function keepFieldFocus(event: MouseEvent<HTMLButtonElement>): void {
  event.preventDefault()
}

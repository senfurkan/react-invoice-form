import { get, type FieldErrors } from 'react-hook-form'

/**
 * Focuses the first field with an error, in the order of the page.
 *
 * React Hook Form's own focus follows the order in which fields register, so
 * fields that appear later would come last, wherever they are on the page.
 */
export function focusFirstInvalidField(
  form: HTMLFormElement,
  errors: FieldErrors,
): void {
  for (const element of form.elements) {
    // `get` returns undefined for elements without a name, such as buttons.
    if (
      element instanceof HTMLElement &&
      get(errors, element.getAttribute('name')) !== undefined
    ) {
      element.focus()
      return
    }
  }
}

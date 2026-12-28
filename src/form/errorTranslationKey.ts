import { isTranslationKey } from '../i18n/isTranslationKey.ts'
import type { TranslationKey } from '../i18n/tr.ts'

/** Returns the key of the text to show for a form error, if there is one. */
export function errorTranslationKey(
  error: unknown,
): TranslationKey | undefined {
  if (error === undefined) {
    return undefined
  }
  const message =
    typeof error === 'object' && error !== null && 'message' in error
      ? error.message
      : undefined
  return typeof message === 'string' && isTranslationKey(message)
    ? message
    : 'validation.unknown'
}

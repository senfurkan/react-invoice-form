import { isTranslationKey } from '../i18n/isTranslationKey.ts'
import type { TranslationKey } from '../i18n/tr.ts'

/** Returns the key of the text to show for a form error, if there is one. */
export function errorTranslationKey(
  error: { message?: string | undefined } | undefined,
): TranslationKey | undefined {
  if (error === undefined) {
    return undefined
  }
  return isTranslationKey(error.message) ? error.message : 'validation.unknown'
}

import { tr, type TranslationKey } from './tr.ts'

export function isTranslationKey(
  text: string | undefined,
): text is TranslationKey {
  // `in` would also accept inherited names such as "toString".
  return text !== undefined && Object.hasOwn(tr, text)
}

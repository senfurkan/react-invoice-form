import { useId, type ReactNode } from 'react'

export interface FieldTexts {
  label: string
  hint?: string | undefined
  error?: string | undefined
}

interface FieldControlProps {
  id: string
  className: string
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

interface FieldProps extends FieldTexts {
  /** Renders the form control. It must receive all the given props. */
  children: (controlProps: FieldControlProps) => ReactNode
}

// The height is fixed, so that inputs, selects and date fields in one row are
// equally high. An error adds an inset ring instead of a thicker border, so
// that neither the size nor the text position of the control changes.
const CONTROL_CLASS_NAME =
  'block h-11 w-full min-w-0 rounded-md border border-control bg-surface px-3 text-base text-ink color-transition hover:border-ink-muted focus:border-accent focus:outline-2 focus:outline-offset-0 focus:outline-accent aria-invalid:border-danger aria-invalid:inset-ring aria-invalid:inset-ring-danger'

/**
 * The label, hint and error that every form control shares.
 *
 * In a grid with `FIELD_ROW_CLASS_NAME`, the label takes one row of the parent
 * grid and the control with its messages the next one (subgrid). Labels and
 * controls of a row then stay aligned, even when only one field has a hint, an
 * error or a label that wraps.
 */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ')

  return (
    <div className="row-span-2 grid min-w-0 grid-rows-subgrid gap-y-0">
      <label
        htmlFor={id}
        className="mb-1.5 self-end text-sm font-medium text-ink"
      >
        {label}
      </label>
      <div>
        <div className="relative">
          {children({
            id,
            className: CONTROL_CLASS_NAME,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': describedBy || undefined,
          })}
        </div>
        <div className="space-y-1 pt-1.5 text-sm wrap-break-word empty:hidden">
          {hint && (
            <p id={hintId} className="text-ink-muted">
              {hint}
            </p>
          )}
          {error && (
            <p id={errorId} className="flex gap-1.5 text-danger">
              <ErrorIcon />
              <span>{error}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/** A row of fields: one column when narrow, the given columns when wide. */
export const FIELD_ROW_CLASS_NAME = 'grid gap-x-4 gap-y-5'

function ErrorIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-0.5 size-4 shrink-0"
      fill="currentColor"
    >
      <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm-.75 3.5h1.5v4.75h-1.5V4.5ZM8 12.25a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" />
    </svg>
  )
}

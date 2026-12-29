import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import type { InvoiceApi, SubmitInvoiceResult } from '../api/invoiceApi.ts'
import { calculateInvoiceTotals } from '../calculation/totals.ts'
import { DemoActions } from '../demo/DemoActions.tsx'
import {
  invoiceFormSchema,
  type InvoiceFormInput,
  type InvoiceFormOutput,
} from '../schema/invoiceFormSchema.ts'
import { CustomerSection } from './CustomerSection.tsx'
import { defaultValues } from './defaultValues.ts'
import { focusFirstInvalidField } from './focusFirstInvalidField.ts'
import { InvoiceSection } from './InvoiceSection.tsx'
import { InvoiceSummary } from './InvoiceSummary.tsx'
import { ItemsSection } from './ItemsSection.tsx'
import { SubmitButton } from './SubmitButton.tsx'
import {
  SubmitFailure,
  SubmitSuccess,
  type SubmitStatus,
} from './SubmitStatus.tsx'

/** What happened to a valid invoice that was sent to the API. */
type SendOutcome =
  | {
      kind: 'answered'
      invoice: InvoiceFormOutput
      result: SubmitInvoiceResult
    }
  | { kind: 'unreachable' }

function blurFocusedField(formElement: HTMLFormElement): void {
  const focused = document.activeElement
  if (focused instanceof HTMLElement && formElement.contains(focused)) {
    focused.blur()
  }
}

interface InvoiceFormProps {
  api: InvoiceApi
}

export function InvoiceForm({ api }: InvoiceFormProps) {
  const form = useForm<InvoiceFormInput, unknown, InvoiceFormOutput>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues,
    mode: 'onTouched',
    // `focusFirstInvalidField` does this in the order of the page instead.
    shouldFocusError: false,
  })
  const formRef = useRef<HTMLFormElement>(null)
  // React Hook Form starts a new submit for every submit event, even while one
  // is pending. A ref changes at once, before React renders again.
  const isPendingRef = useRef(false)
  const [status, setStatus] = useState<SubmitStatus>({ kind: 'idle' })
  // Incremented to submit the form once the new values have been rendered.
  const [demoSubmitRequest, setDemoSubmitRequest] = useState(0)

  useEffect(() => {
    if (demoSubmitRequest > 0) {
      formRef.current?.requestSubmit()
    }
  }, [demoSubmitRequest])

  async function send(invoice: InvoiceFormOutput): Promise<SendOutcome> {
    try {
      return {
        kind: 'answered',
        invoice,
        result: await api.submitInvoice(invoice),
      }
    } catch {
      return { kind: 'unreachable' }
    }
  }

  async function submit(formElement: HTMLFormElement, event: SubmitEvent) {
    isPendingRef.current = true
    setStatus({ kind: 'idle' })
    try {
      // `handleSubmit` passes only the output of the schema, never the raw
      // values of the fields.
      const outcome = await form.handleSubmit(send, (errors) => {
        focusFirstInvalidField(formElement, errors)
      })(event)
      // Handled after `handleSubmit` has finished, so that it cannot overwrite
      // the error or the reset with its own final state. Undefined when the
      // values are not valid.
      if (outcome === undefined) {
        return
      }
      if (outcome.kind === 'unreachable') {
        // All values stay, so that the user can submit again.
        setStatus({ kind: 'failed' })
        return
      }
      const { invoice, result } = outcome
      if (result.ok) {
        setStatus({
          kind: 'succeeded',
          invoiceNumber: invoice.invoiceNumber,
          grandTotalKurus: calculateInvoiceTotals(invoice.items)
            .grandTotalKurus,
        })
        // A mouse click on submit leaves the focus in a field. If that field
        // lost the focus after the reset, it would be validated while empty
        // and show an error. React Hook Form ignores the validation of a blur
        // that happens before a reset.
        blurFocusedField(formElement)
        form.reset(defaultValues)
      } else {
        // The other values stay. The resolver removes this error as soon as
        // the field changes, because the form validates again on change after
        // a submit.
        form.setError(
          result.field,
          { type: 'server', message: result.errorKey },
          { shouldFocus: true },
        )
      }
    } finally {
      isPendingRef.current = false
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    if (isPendingRef.current) {
      event.preventDefault()
      return
    }
    void submit(event.currentTarget, event)
  }

  function fillAndSubmit(values: InvoiceFormInput) {
    if (isPendingRef.current) {
      return
    }
    setStatus({ kind: 'idle' })
    // The default values stay, for "Reset" and for the reset after a success.
    form.reset(values, { keepDefaultValues: true })
    setDemoSubmitRequest((count) => count + 1)
  }

  function resetAll() {
    if (isPendingRef.current) {
      return
    }
    setStatus({ kind: 'idle' })
    form.reset(defaultValues)
  }

  return (
    <FormProvider {...form}>
      <DemoActions onFillAndSubmit={fillAndSubmit} onReset={resetAll} />
      {/* From 1024 px: the sections on the left, and on the right one card
          that stays visible while scrolling. The DOM order is the visual and
          the keyboard order in both layouts. */}
      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 grid items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]"
      >
        <div className="min-w-0 space-y-4 sm:space-y-6">
          <CustomerSection />
          <InvoiceSection />
          <ItemsSection />
        </div>
        <div className="card space-y-5 p-4 sm:p-6 lg:sticky lg:top-6">
          <InvoiceSummary />
          <SubmitButton />
          {status.kind === 'failed' && <SubmitFailure />}
          {status.kind === 'succeeded' && <SubmitSuccess {...status} />}
        </div>
      </form>
    </FormProvider>
  )
}

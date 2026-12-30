# react-invoice-form

A single-screen invoice form that shows centralized form management and validation in React.

[![CI](https://github.com/senfurkan/react-invoice-form/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/senfurkan/react-invoice-form/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Live demo: https://senfurkan.github.io/react-invoice-form/

## What it shows

One form with a customer (individual or corporate), invoice details and a list of items, with totals that update while you type. All validation rules are in one schema, and server errors appear on the field they belong to. The interface is in Turkish and English.

![The form in English after "Fill with invalid data": error messages under the ID number, invoice number, due date, a unit price, a description and a quantity, and the invoice summary on the right](docs/invalid-data.png)

![The success message under the submit button, with the invoice number and the grand total, next to the emptied form](docs/success.png)

## Try it

A tour of about 60 seconds. The app opens in Turkish, so press **EN** first.

1. Press **Fill with invalid data**. The form is filled and submitted, each mistake is shown under its field, and the focus moves to the first one.
2. While the errors are visible, press **TR** and then **EN**. The errors change language and the values stay.
3. Press **Trigger a server error**. A valid invoice is sent, and the fake API rejects its number. Change the number to `DMO2026000000002`: the error disappears.
4. Open the browser's DevTools, set the network to **Offline** and press **Create invoice**. A message says that the invoice could not be sent, and all values stay. Go online and press the button again: the invoice is created.

### Run it locally

You need Node 22.13 or later in the 22.x line, Node 24, or Node 26 and later. CI uses Node 22 (see [`.nvmrc`](.nvmrc)).

```sh
npm install && npm run dev
```

Open the address that Vite prints. It ends with `/react-invoice-form/`.

## How it works

```mermaid
flowchart LR
  fields[Form fields<br/>text values] --> form[React Hook Form]
  form --> schema[Zod schema]
  schema -->|valid: typed output| api[InvoiceApi]
  schema -->|invalid: translation keys| messages[Messages in the<br/>selected language]
  api -->|rejected: field and translation key| messages
  api -->|accepted| success[Success message]
  api -->|no answer: request throws| failure[Connection message]
```

The fields are registered with React Hook Form, which validates them with the Zod schema through `zodResolver`. A valid form gives the schema's output, with numbers instead of text, and only that output goes to the API. An error is stored as a translation key, and the component turns it into text when it renders.

## Technical decisions and why

### One Zod schema for all rules, with separate input and output types

- **Decision:** [`invoiceFormSchema`](src/schema/invoiceFormSchema.ts) holds the validation rules of the form. `InvoiceFormInput` describes what the fields hold (text), and `InvoiceFormOutput` describes the validated invoice (numbers, prices in kuruş).
- **Reason:** The rules and both types come from one place, and unconverted text cannot be passed to code that expects numbers. The summary reuses the item rules from the same file.
- **Rejected:** Rules on each `register` call with hand-written types, which can drift apart.

### Money is an integer number of kuruş; VAT is rounded per line, half up

- **Decision:** Prices and totals are integers in kuruş. VAT is calculated and rounded for each line, then added up.
- **Reason:** Decimal fractions are not exact in floating point. Rounding per line means that the total VAT is always the sum of the VAT of the single lines.
- **Rejected:** Amounts in lira as floating point numbers, and rounding only once on the total.

### The price stays text, and `1.250` is rejected

- **Decision:** The price field is a text field. It accepts digits with an optional comma or dot and at most two decimals.
- **Reason:** `1.250` can mean 1250 or 1.25. A wrong guess changes the amount of an invoice, so the form asks the user instead.
- **Rejected:** Guessing from the selected language, and `<input type="number">`, which does not give the form the typed text when it cannot read it as a number.

### Totals are calculated, never stored in the form

- **Decision:** The summary calculates the totals from the items on every render. The success message keeps the grand total of the invoice that was sent, because the form is reset at that moment.
- **Reason:** A stored total can disagree with the items.
- **Rejected:** A total field that is updated when an item changes.

### Errors are stored as translation keys

- **Decision:** The schema and the API return keys such as `validation.tckn.format`, never texts.
- **Reason:** Visible errors change with the language, without validating again. TypeScript rejects a key that does not exist.
- **Rejected:** Translated messages inside the schema, which keep the old language until the next validation.

### Validation on blur first, then while typing

- **Decision:** React Hook Form runs in `onTouched` mode: a field is first validated when it loses the focus, then on every change. In item rows, errors are shown only for fields that were left or submitted.
- **Reason:** An error does not appear while the user types a value for the first time, and it disappears as soon as the value is fixed.
- **Rejected:** Validating on every change from the start, or only on submit.

### The due date rule runs on its own

- **Decision:** "Due date on or after issue date" is a schema refinement with Zod's `when` option. A change of the issue date also validates the due date again, if the user has already reached it or has submitted.
- **Reason:** Without `when`, Zod can skip the rule because another field is invalid. Without the second step, the due date error would not follow the issue date.
- **Rejected:** A plain refinement, and a date comparison inside a component.

### `field.id` as the key of an item row

- **Decision:** Item rows use the `id` from `useFieldArray` as their React key.
- **Reason:** Each row component remembers how many submits happened before it was added. With the index as key, removing a row gives that memory to the row that moves up, and a field the user never reached shows an error.
- **Rejected:** The array index.

### Narrow `useFormState` subscriptions

- **Decision:** Components subscribe to form state where they read it: each section to its own fields, the submit button to `isSubmitting`.
- **Reason:** A field's error that appears or disappears renders its section again, not the whole form. A submit and a reset still render the whole form.
- **Rejected:** Reading all form state in the top component and passing it down.

### Focus on the first invalid field in page order

- **Decision:** After a failed submit, [`focusFirstInvalidField`](src/form/focusFirstInvalidField.ts) walks the form elements and focuses the first one with an error.
- **Reason:** React Hook Form focuses in the order in which fields register. Fields that appear later, such as the corporate fields, would come last wherever they are on the page.
- **Rejected:** The built-in `shouldFocusError`.

### Buttons keep the focus in the field while pressed

- **Decision:** Submit, "Add item" and "Remove" call `preventDefault` on mouse down.
- **Reason:** Without it, the field loses the focus on mouse down, its error appears and can move the button before mouse up, and the click is lost.
- **Rejected:** Reserving empty space for an error under every field.

### A replaceable API

- **Decision:** The form knows only the [`InvoiceApi`](src/api/invoiceApi.ts) interface. An expected rejection is a returned value; a connection failure is a thrown error.
- **Reason:** A rejection names a field and is part of the normal flow. A request without an answer has nothing to show on a field.
- **Rejected:** Calling the fake API from the form, and throwing for both cases.

### No UI, i18n or state library

- **Decision:** The components and the translation code are part of the project, styled with Tailwind CSS. Form state is in React Hook Form, and the rest is React state and context.
- **Reason:** One screen and two languages need little of what such a library offers, and the behavior stays visible in the code.
- **Rejected:** A component library, an i18n library and a global store.

### TypeScript is pinned to 6.0

- **Decision:** `package.json` allows only patch updates of TypeScript 6.0.
- **Reason:** The installed `typescript-eslint` supports TypeScript versions below 6.1.
- **Rejected:** A newer TypeScript without supported type-aware lint rules.

## Replacing the fake API

1. Add a file such as `src/api/httpInvoiceApi.ts` with a function that returns an `InvoiceApi`.
2. In `submitInvoice`, send the invoice. Return `{ ok: true }` when it is accepted, and `{ ok: false, field, errorKey }` for a rejection that belongs to a field. Throw when there is no usable answer, and set a timeout: the form itself has none.
3. For a new rejection, add its key to `src/i18n/tr.ts` and `src/i18n/en.ts`, and a new field name to `ServerErrorField`.
4. In [`src/main.tsx`](src/main.tsx), change the one statement that creates the API, `const invoiceApi = createFakeInvoiceApi(...)`, to create yours. Then remove the fake API's import and `FAKE_API_DELAY_MS`.

The "Trigger a server error" button expects the number `DMO2026000000001` to be rejected, which a real server will not necessarily do.

## Project structure

```text
.github/workflows/   CI and deployment
docs/                screenshots for this file
e2e/                 Playwright tests
public/              static files
src/
  api/               API interface and fake API
  calculation/       price parsing, VAT and totals
  components/        form controls and language switcher
  demo/              demo buttons and invented data
  form/              form sections, submit flow and focus handling
  i18n/              dictionaries, formatting and language storage
  schema/            Zod schema and check digit rules
```

## Scripts

| Command                | What it does                                  |
| ---------------------- | --------------------------------------------- |
| `npm run dev`          | Starts the development server                 |
| `npm run build`        | Type-checks and builds into `dist/`           |
| `npm run preview`      | Serves the built app                          |
| `npm run typecheck`    | Type-checks the project                       |
| `npm run lint`         | Runs ESLint; a warning fails the run          |
| `npm run format`       | Formats the files with Prettier               |
| `npm run format:check` | Checks the formatting                         |
| `npm run test`         | Runs the unit tests once                      |
| `npm run test:watch`   | Runs the unit tests on every change           |
| `npm run check`        | Type check, lint, format check and unit tests |
| `npm run test:e2e`     | Builds the app and runs the E2E tests         |
| `npm run test:e2e:ui`  | Opens the Playwright UI                       |

## Testing

Before the first E2E run, install the browser with `npx playwright install chromium`.

**Unit tests (Vitest)** cover price parsing, VAT and totals, the TCKN and tax number check digits, the schema rules, the fake API, the demo data, the dictionaries, number formatting and small form helpers.

**E2E tests (Playwright)** run against the production build. They cover the default language, switching language and customer type, adding and removing items, the due date rule, price input, the demo data with invalid values, a successful submit, a rejected invoice number, a submit without a connection, a mouse press on submit while an error appears, and a double click on submit.

**Not covered:** there are no component tests, visual comparisons or automated accessibility checks. No test presses "Reset" or blocks browser storage. No test runs against the deployed site.

## Accessibility notes

- Every control has a label. Hints and errors are linked with `aria-describedby`, and invalid fields have `aria-invalid`.
- After a failed submit, the focus moves to the first invalid field. After a success, it moves to the success message. After a row is removed, it moves to "Add item".
- The connection message is an alert. The totals are not a live region, so that they are not read after every keystroke.
- Field errors are not live regions either: an error that appears when a field loses the focus is not announced at that moment.
- The fields do not have `required` or `aria-required`.
- While a submit is pending, the buttons use `aria-disabled` instead of `disabled`, so that they keep the focus.
- The page's `lang` attribute follows the selected language.
- Color transitions are turned off when the user prefers reduced motion.

## Known limits

- There is no backend.
- Used invoice numbers are forgotten when the page reloads.
- Frontend validation does not replace server validation.
- The format of the date input follows the browser's language, not the selected one.
- The check digit rules for TCKN and tax number come from several matching public sources, not from an official document. A valid number does not prove that the person or company exists.
- The E2E tests run only in Chromium.

## License

[MIT](LICENSE)

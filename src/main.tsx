import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createFakeInvoiceApi } from './api/fakeInvoiceApi.ts'
import { App } from './App.tsx'
import { I18nProvider } from './i18n/I18nProvider.tsx'
import './index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element with id "root" was not found in index.html')
}

const FAKE_API_DELAY_MS = 1000

// The only place that chooses the API. A real API replaces this one here.
const invoiceApi = createFakeInvoiceApi({
  delay: () =>
    new Promise((resolve) => {
      setTimeout(resolve, FAKE_API_DELAY_MS)
    }),
  isOnline: () => navigator.onLine,
})

createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider>
      <App invoiceApi={invoiceApi} />
    </I18nProvider>
  </StrictMode>,
)

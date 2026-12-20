import type { Metadata } from 'next'
import { CheckoutForm } from '@/components/store/checkout-form'

export const metadata: Metadata = { title: 'Checkout — AURA Vessel' }

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">
      <CheckoutForm />
    </main>
  )
}

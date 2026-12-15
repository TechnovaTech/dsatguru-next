// Business events go into the Google Tag Manager data layer; container GTM-NZPM3NBW
// turns them into GA4 events. Never put personal data (name, email, phone, message
// text) in these events: Google Analytics terms forbid it.
function layer() {
  window.dataLayer = window.dataLayer || []
  return window.dataLayer
}

export function trackEvent(event, params = {}) {
  if (typeof window === 'undefined') return
  layer().push({ event, ...params })
}

// GA4 e-commerce purchase. Google recommends clearing the previous ecommerce object first.
export function trackPurchase({ transactionId, value, courseId, type }) {
  if (typeof window === 'undefined') return
  layer().push({ ecommerce: null })
  layer().push({
    event: 'purchase',
    ecommerce: {
      transaction_id: transactionId,
      currency: 'USD',
      ...(value ? { value } : {}),
      items: [{ item_id: courseId || 'course', item_category: type || 'course', quantity: 1, ...(value ? { price: value } : {}) }],
    },
  })
}

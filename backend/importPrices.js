import 'dotenv/config'
import { supabase } from './supabase.js'

const API_KEY = process.env.PRICES_API_KEY
const PHONE_NAME = 'iPhone 15 Pro'

async function importPrices() {
  if (!API_KEY) throw new Error('Missing PRICES_API_KEY')

  // Find the phone already stored in Supabase.
  const { data: phones, error: phoneError } = await supabase
    .from('phones')
    .select('id, name')
    .ilike('name', `%${PHONE_NAME}%`)
    .limit(5)

  if (phoneError) throw phoneError

  if (!phones?.length) {
    console.log('Phone not found in Supabase. Nothing imported.')
    return
  }

  // Only import when we have an exact model match.
  const phone = phones.find(
    p => p.name.toLowerCase() === PHONE_NAME.toLowerCase()
  )

  if (!phone) {
    console.log('No exact phone match:', phones)
    return
  }

  const url = new URL(
    'https://api.pricesapi.io/api/v1/products/search'
  )
 url.searchParams.set('q', 'Apple iPhone 15 Pro')
  url.searchParams.set('market', 'us')
  url.searchParams.set('limit', '3')

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      Accept: 'application/json'
    }
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    console.error('PricesAPI error:', result.error)
    return
  }

  const products = result.data?.products ?? []
  const seen = new Set()
  let saved = 0

  for (const product of products) {
    for (const offer of product.offers ?? []) {
      if (
        !offer.seller ||
        !offer.url ||
        !Number.isFinite(Number(offer.price)) ||
        Number(offer.price) <= 0 ||
        offer.currency !== 'USD'
      ) continue

      // Avoid accidentally importing another phone model.
      const title = offer.product_title ?? product.title ?? ''
      if (!/iphone\s*15\s*pro\b(?!\s*max)/i.test(title)) continue

      const key = `${offer.seller}|${offer.url}`
      if (seen.has(key)) continue
      seen.add(key)

      const { data: savedOffer, error: offerError } =
        await supabase
          .from('retailer_offers')
          .upsert({
            phone_id: phone.id,
            retailer: offer.seller,
            product_url: offer.url,
            variant: '',
            price_usd: Number(offer.price),
            currency: 'USD',
            last_checked: new Date().toISOString()
          }, {
            onConflict: 'phone_id,retailer,product_url,variant'
          })
          .select('id')
          .single()

      if (offerError) {
        console.error('Offer error:', offerError.message)
        continue
      }

      const { error: historyError } = await supabase
        .from('price_history')
        .insert({
          offer_id: savedOffer.id,
          price_usd: Number(offer.price),
          recorded_at: new Date().toISOString()
        })

      if (historyError) {
        console.error('History error:', historyError.message)
        continue
      }

      saved++
    }
  }

  console.log(`Saved ${saved} offers with price observations.`)
}

importPrices().catch(console.error)
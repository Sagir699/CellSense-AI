import 'dotenv/config'

const apiKey = process.env.PRICES_API_KEY

async function testPriceHistory() {
  try {
    const url = new URL(
      'https://api.pricesapi.io/api/v1/products/history'
    )

  url.searchParams.set('id', '151001927')
url.searchParams.set('id_type', 'pricesapi')
url.searchParams.set('market', 'us')
url.searchParams.set('from', '2026-10-01')
url.searchParams.set('to', '2026-11-22')

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json'
      }
    })

    const data = await response.json()

    console.log('HTTP Status:', response.status)
    console.log(JSON.stringify(data, null, 2))
  } catch (error) {
    console.error('Error:', error.message)
  }
}

testPriceHistory()
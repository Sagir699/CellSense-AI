import 'dotenv/config'
import { supabase } from './supabase.js'

const API_URL = 'https://api.mobileapi.dev/devices/'
const PAGE_SIZE = 50
const MAX_REQUESTS = 10
const DELAY_MS = 13000

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms))

function clean(value) {
  return typeof value === 'string'
    ? value.trim() || null
    : value ?? null
}

function parseReleaseDate(value) {
  const match = value?.match(
    /(\d{4}),?\s+([A-Za-z]+)\s+(\d{1,2})/
  )

  if (!match) return null

  const date = new Date(
    `${match[2]} ${match[3]}, ${match[1]}`
  )

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString().slice(0, 10)
}

async function savePhone(device) {
  if (!device.id || !device.name ||
      !device.manufacturer_name) {
    return false
  }

  const { data: brand, error: brandError } =
    await supabase
      .from('brands')
      .upsert(
        { name: device.manufacturer_name },
        { onConflict: 'name' }
      )
      .select('id')
      .single()

  if (brandError) throw brandError

  const { image_b64, ...metadata } = device

  const { data: phone, error: phoneError } =
    await supabase
      .from('phones')
      .upsert({
        external_id: `mobileapi:${device.id}`,
        brand_id: brand.id,
        name: device.name,
        image_url: clean(device.image_url),
        release_date: parseReleaseDate(
          device.release_date
        ),
        source_name: 'mobileapi',
        raw_data: metadata,
        updated_at: new Date().toISOString()
      }, { onConflict: 'external_id' })
      .select('id')
      .single()

  if (phoneError) throw phoneError

  const hardware = clean(device.hardware)

  const ram = hardware?.match(
    /\d+(?:\.\d+)?\s*GB\s*RAM/i
  )?.[0] ?? null

  const processor = hardware
    ?.replace(/\d+(?:\.\d+)?\s*GB\s*RAM,?\s*/i, '')
    .trim() || null

  const { error: specsError } = await supabase
    .from('phone_specs')
    .upsert({
      phone_id: phone.id,
      processor,
      ram,
      storage: clean(device.storage),
      display: clean(device.screen_resolution),
      camera: clean(device.camera),
      battery: clean(device.battery_capacity),
      extra_specs: {
        colors: clean(device.colors),
        weight: clean(device.weight),
        thickness: clean(device.thickness),
        model_numbers: clean(device.model_numbers)
      }
    }, { onConflict: 'phone_id' })

  if (specsError) throw specsError

  return true
}

async function main() {
  let imported = 0
  let requests = 0

   for (let page = 2; page <= 10; page++) {
    const url = new URL(API_URL)
    url.searchParams.set('page', String(page))
    url.searchParams.set('limit', String(PAGE_SIZE))

    console.log(`Fetching page ${page}...`)

    requests++

    const response = await fetch(url, {
      headers: {
        Authorization: `Token ${process.env.MOBILE_API_KEY}`
      }
    })

    if (!response.ok) {
      throw new Error(
        `API returned status ${response.status}`
      )
    }

    const result = await response.json()

    if (!Array.isArray(result.devices)) {
      throw new Error('Unexpected API response format')
    }

    for (const device of result.devices) {
      try {
        if (await savePhone(device)) imported++
      } catch (error) {
        console.error(
          `Failed to save ${device.name}:`,
          error.message
        )
      }
    }

    console.log(
      `Page ${page} completed. Saved: ${imported}`
    )

    if (!result.has_next ||
        result.devices.length === 0) {
      break
    }

    if (page < MAX_REQUESTS) {
      await sleep(DELAY_MS)
    }
  }

  console.log('Import finished!')
  console.log(`Requests attempted: ${requests}`)
  console.log(`Phones saved: ${imported}`)
}

main().catch(error => {
  console.error('Import stopped:', error.message)
  process.exitCode = 1
})
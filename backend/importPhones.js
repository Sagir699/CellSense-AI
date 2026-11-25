import 'dotenv/config'
import { supabase } from './supabase.js'

const API_BASE = 'https://api.mobileapi.dev'

// Convert empty strings into null
function clean(value) {
  return typeof value === 'string'
    ? value.trim() || null
    : value ?? null
}

// Extract the release date when available
function parseReleaseDate(value) {
  if (!value) return null

  const match = value.match(
    /(\d{4}),?\s+([A-Za-z]+)\s+(\d{1,2})/
  )

  if (!match) return null

  const [, year, month, day] = match
  const date = new Date(`${month} ${day}, ${year}`)

  return Number.isNaN(date.getTime())
    ? null
    : date.toISOString().slice(0, 10)
}

async function importPhone(device) {
  // 1. Save manufacturer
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

  // 2. Save smartphone
  const { image_b64, ...deviceMetadata } = device

  const { data: phone, error: phoneError } =
    await supabase
      .from('phones')
      .upsert(
        {
          external_id: `mobileapi:${device.id}`,
          brand_id: brand.id,
          name: device.name,
          image_url: clean(device.image_url),
          release_date: parseReleaseDate(
            device.release_date
          ),
          source_name: 'mobileapi',
          raw_data: deviceMetadata,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'external_id' }
      )
      .select('id')
      .single()

  if (phoneError) throw phoneError

  // 3. Save specifications
  const hardware = clean(device.hardware)

  const ram = hardware?.match(
    /\d+(?:\.\d+)?\s*GB\s*RAM/i
  )?.[0] ?? null

  const processor = hardware
    ?.replace(/\d+(?:\.\d+)?\s*GB\s*RAM,?\s*/i, '')
    .trim() || null

  const { error: specsError } = await supabase
    .from('phone_specs')
    .upsert(
      {
        phone_id: phone.id,
        processor,
        ram,
        storage: clean(device.storage),
        display: clean(device.screen_resolution),
        camera: clean(device.camera),
        battery: clean(device.battery_capacity),
        extra_specs: {
          model_numbers: clean(device.model_numbers),
          colors: clean(device.colors),
          weight: clean(device.weight),
          thickness: clean(device.thickness)
        }
      },
      { onConflict: 'phone_id' }
    )

  if (specsError) throw specsError

  console.log(`Imported: ${device.name}`)
}

async function main() {
  const url = new URL('/devices/search/', API_BASE)

  url.searchParams.set('name', 'iPhone 15 Pro')
  url.searchParams.set('limit', '5')

  const response = await fetch(url, {
    headers: {
      Authorization: `Token ${process.env.MOBILE_API_KEY}`
    }
  })

  if (!response.ok) {
    throw new Error(
      `MobileAPI request failed: ${response.status}`
    )
  }

  const result = await response.json()

  // Start with only the exact model
  const device = result.devices?.find(
    item =>
      item.name.toLowerCase() === 'iphone 15 pro' &&
      item.manufacturer_name === 'Apple'
  )

  if (!device) {
    throw new Error('iPhone 15 Pro not found')
  }

  await importPhone(device)

  console.log('Import completed successfully!')
}

main().catch(error => {
  console.error('Import failed:', error.message)
  process.exitCode = 1
})
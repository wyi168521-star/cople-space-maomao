import { createError, defineEventHandler, sendNoContent, setHeader } from 'h3'
import { supabaseRelayTarget } from '../../utils/supabaseRelay'

export default defineEventHandler(async event => {
  setHeader(event, 'Cache-Control', 'no-store')
  const config = useRuntimeConfig(event)

  try {
    const key = config.public.supabaseAnonKey
    if (key) {
      const target = supabaseRelayTarget(config.public.supabaseUrl, 'rest/v1/rpc/love_database_health')
      const response = await fetch(target, {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        redirect: 'error',
        signal: AbortSignal.timeout(5000),
      })
      if (!response.ok) {
        await response.body?.cancel()
      } else if (await response.json() === true) {
        return sendNoContent(event)
      }
    }
  } catch {
    // Return a generic availability error without exposing upstream details.
  }

  throw createError({ statusCode: 503, statusMessage: 'Database unavailable' })
})

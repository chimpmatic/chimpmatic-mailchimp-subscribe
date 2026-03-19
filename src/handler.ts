export interface SubscribeHandlerConfig {
  apiKey: string
  audienceId: string
}

export interface SubscribeRequest {
  email: string
  mergeFields?: Record<string, string>
}

export interface SubscribeResult {
  ok: boolean
  status: number
  body: { message?: string; error?: string }
}

export async function handleSubscribe(
  config: SubscribeHandlerConfig,
  data: SubscribeRequest
): Promise<SubscribeResult> {
  const { apiKey, audienceId } = config
  const { email, mergeFields } = data

  if (!email) {
    return { ok: false, status: 400, body: { error: 'Email is required.' } }
  }

  const dc = apiKey.split('-').pop()
  const url = `https://${dc}.api.mailchimp.com/3.0/lists/${audienceId}/members`

  const body: Record<string, unknown> = {
    email_address: email,
    status: 'subscribed',
  }

  if (mergeFields && Object.keys(mergeFields).length > 0) {
    body.merge_fields = mergeFields
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `apikey ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    const result = await res.json()

    if (res.ok) {
      return { ok: true, status: 200, body: { message: 'Successfully subscribed!' } }
    }

    if (result.title === 'Member Exists') {
      return { ok: false, status: 400, body: { error: 'You are already subscribed.' } }
    }

    return {
      ok: false,
      status: res.status,
      body: { error: result.detail || 'Subscription failed.' },
    }
  } catch {
    return { ok: false, status: 502, body: { error: 'Could not connect to Mailchimp.' } }
  }
}

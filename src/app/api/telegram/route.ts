import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { token, method, payload } = body

    if (!token || !method) {
      return NextResponse.json({ ok: false, description: 'Missing token or method' }, { status: 400 })
    }

    const url = `https://api.telegram.org/bot${token}/${method}`
    
    const options: RequestInit = {
      method: payload ? 'POST' : 'GET',
      headers: payload ? { 'Content-Type': 'application/json' } : undefined,
      body: payload ? JSON.stringify(payload) : undefined
    }

    // Telegram's getWebhookInfo can be called with POST or GET
    // If payload is empty, we just do POST without body or GET
    if (!payload && method !== 'getWebhookInfo') {
      options.method = 'GET'
    } else {
      options.method = 'POST'
    }

    const response = await fetch(url, options)
    const data = await response.json()

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Telegram API Proxy Error:', error)
    return NextResponse.json({ ok: false, description: error.message }, { status: 500 })
  }
}

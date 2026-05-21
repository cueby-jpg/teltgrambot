import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { bot_id, messages, target } = body
    // target: 'all' | 'active' | string[] (array of telegram_ids)

    if (!bot_id || !messages || messages.length === 0) {
      return NextResponse.json({ error: 'Missing bot_id or messages' }, { status: 400 })
    }

    // 1. Fetch bot token
    const { data: botData, error: botError } = await supabase
      .from('bots')
      .select('token, name')
      .eq('id', bot_id)
      .single()

    if (botError || !botData?.token) {
      return NextResponse.json({ error: 'Bot not found or missing token' }, { status: 404 })
    }

    // 2. Fetch target customers
    let query = supabase
      .from('telegram_customers')
      .select('telegram_id, first_name, username')
      .eq('bot_id', bot_id)

    if (target === 'active' || target === 'all') {
      // Note: target === 'active' filter removed because 'status' column does not exist in DB yet
    } else if (Array.isArray(target)) {
      query = query.in('telegram_id', target)
    }

    const { data: customers, error: custError } = await query

    if (custError || !customers || customers.length === 0) {
      return NextResponse.json({ error: 'No customers found', details: custError?.message }, { status: 404 })
    }

    // 3. Send broadcast messages
    let successCount = 0
    let failCount = 0
    const failedIds: string[] = []

    for (const customer of customers) {
      try {
        for (const msg of messages) {
          const chatId = customer.telegram_id

          if (msg.type === 'text') {
            await fetch(`https://api.telegram.org/bot${botData.token}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: chatId,
                text: msg.text,
                parse_mode: 'HTML'
              })
            })
          } else if (msg.type === 'photo') {
            const payload: any = { chat_id: chatId }
            if (msg.media_url) payload.photo = msg.media_url
            if (msg.text) payload.caption = msg.text
            payload.parse_mode = 'HTML'

            await fetch(`https://api.telegram.org/bot${botData.token}/sendPhoto`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            })
          } else if (msg.type === 'video') {
            const payload: any = { chat_id: chatId }
            if (msg.media_url) payload.video = msg.media_url
            if (msg.text) payload.caption = msg.text
            payload.parse_mode = 'HTML'

            await fetch(`https://api.telegram.org/bot${botData.token}/sendVideo`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            })
          }

          // Rate limit: ~30msg/sec for Telegram bots
          await new Promise(resolve => setTimeout(resolve, 50))
        }
        successCount++
      } catch (err) {
        failCount++
        failedIds.push(customer.telegram_id)
      }
    }

    // 4. Save broadcast record
    await supabase.from('broadcasts').insert({
      bot_id,
      messages,
      target_type: Array.isArray(target) ? 'selected' : target,
      total_recipients: customers.length,
      success_count: successCount,
      fail_count: failCount,
      failed_ids: failedIds,
      status: failCount === 0 ? 'completed' : 'partial'
    })

    return NextResponse.json({
      ok: true,
      total: customers.length,
      success: successCount,
      failed: failCount,
      failedIds
    })

  } catch (err: any) {
    console.error('Broadcast Error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

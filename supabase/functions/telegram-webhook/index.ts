import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // We expect the bot_id to be passed as a query parameter in the webhook URL
    // e.g. https://<project>.supabase.co/functions/v1/telegram-webhook?bot_id=<UUID>
    const url = new URL(req.url)
    const botId = url.searchParams.get('bot_id')

    if (!botId) {
      return new Response(JSON.stringify({ error: 'Missing bot_id parameter' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    // Initialize Supabase Client with Service Role Key to bypass RLS
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const update = await req.json()

    // 1. Process Message
    if (update.message) {
      const msg = update.message
      const chatId = msg.chat.id
      const text = msg.text || ''
      const fromUser = msg.from

      // Determine Message Type
      let msgType = 'text'
      let mediaUrl = null
      
      if (msg.photo) {
        msgType = 'photo'
      } else if (msg.video) {
        msgType = 'video'
      } else if (msg.document) {
        msgType = 'file'
      } else if (msg.sticker) {
        msgType = 'sticker'
      }

      // Insert Customer Message into Supabase
      const { error: insertError } = await supabaseClient.from('telegram_messages').insert({
        bot_id: botId,
        chat_id: chatId,
        sender_type: 'customer',
        message_type: msgType,
        text: text,
        media_url: mediaUrl
      })

      if (insertError) {
        console.error('Error inserting message:', insertError)
      }

      // Upsert Customer if it's a /start command
      if (text.startsWith('/start') && fromUser) {
        await supabaseClient.from('telegram_customers').upsert({
          bot_id: botId,
          telegram_id: String(fromUser.id),
          first_name: fromUser.first_name,
          last_name: fromUser.last_name || null,
          username: fromUser.username || null,
          status: 'active'
        }, { onConflict: 'telegram_id' })
      }

      // Auto-reply logic (Welcome message & Custom commands)
      if (text) {
        try {
          // Fetch Bot Token
          const { data: botData } = await supabaseClient
            .from('bots')
            .select('token, name')
            .eq('id', botId)
            .single()

          if (botData && botData.token) {
            let replyText = null

            // Fetch all commands for the bot
            const { data: commands } = await supabaseClient
              .from('bot_commands')
              .select('keyword, keywords, responses')
              .eq('bot_id', botId)

            let matchedResponses: any[] = []

            if (commands) {
              const userText = text.trim().toLowerCase()
              // Try to find a matching custom command using keywords array or legacy keyword
              const matchedCommand = commands.find(c => {
                // Check keywords array first (new format)
                const kwList: string[] = (c.keywords && Array.isArray(c.keywords) && c.keywords.length > 0)
                  ? c.keywords
                  : (c.keyword ? [c.keyword] : [])
                
                return kwList.some(kw => {
                  const kwLower = kw.trim().toLowerCase()
                  return userText === kwLower || (kwLower.startsWith('/') && userText.startsWith(kwLower + ' '))
                })
              })

              if (matchedCommand && matchedCommand.responses && matchedCommand.responses.length > 0) {
                matchedResponses = matchedCommand.responses
              }
            }

            if (matchedResponses.length === 0 && text.startsWith('/start')) {
              // Default welcome message if no custom /start command is set
              matchedResponses = [`สวัสดีคุณ ${fromUser?.first_name || ''} 👋\n\nยินดีต้อนรับเข้าสู่บริการของ ${botData.name || 'เรา'} ครับ/ค่ะ \nหากมีข้อสงสัยหรือต้องการสอบถามข้อมูล สามารถพิมพ์ข้อความทิ้งไว้ได้เลย แอดมินจะรีบมาตอบกลับนะครับ 😊`]
            }

            if (matchedResponses.length > 0) {
              for (const item of matchedResponses) {
                // Support both string and object responses
                const r = typeof item === 'string' ? { type: 'text', text: item, media_url: null } : item
                if (!r.text?.trim() && !r.media_url) continue

                let sentMsgType = r.type || 'text'

                if (r.type === 'photo' && r.media_url) {
                  const payload: any = { chat_id: chatId, photo: r.media_url, parse_mode: 'HTML' }
                  if (r.text) payload.caption = r.text
                  await fetch(`https://api.telegram.org/bot${botData.token}/sendPhoto`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                  })
                } else if (r.type === 'video' && r.media_url) {
                  const payload: any = { chat_id: chatId, video: r.media_url, parse_mode: 'HTML' }
                  if (r.text) payload.caption = r.text
                  await fetch(`https://api.telegram.org/bot${botData.token}/sendVideo`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                  })
                } else {
                  await fetch(`https://api.telegram.org/bot${botData.token}/sendMessage`, {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ chat_id: chatId, text: r.text, parse_mode: 'HTML' })
                  })
                  sentMsgType = 'text'
                }

                // Save bot reply to database
                await supabaseClient.from('telegram_messages').insert({
                  bot_id: botId,
                  chat_id: chatId,
                  sender_type: 'bot',
                  message_type: sentMsgType,
                  text: r.text || '',
                  media_url: r.media_url || null
                })

                // Small delay to avoid rate limits
                await new Promise(resolve => setTimeout(resolve, 50))
              }
            }
          }
        } catch (err) {
          console.error('Failed to process auto-reply:', err)
        }
      }
    }

    // Always return 200 OK so Telegram doesn't retry
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })

  } catch (error) {
    console.error('Error processing webhook:', error)
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    })
  }
})

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// We must use the Service Role Key to bypass RLS in the webhook (since it runs server-side without a user session)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! 
// Note: In production, you SHOULD use a true Service Role Key, not the public anon key.

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Helper: Download file from Telegram and upload to Supabase Storage
async function downloadAndUploadMedia(token: string, fileId: string, botId: string, prefix: string): Promise<string | null> {
  try {
    // 1. Get file path from Telegram
    const fileRes = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${fileId}`)
    const fileData = await fileRes.json()
    if (!fileData.ok || !fileData.result?.file_path) return null

    // 2. Download the file
    const downloadUrl = `https://api.telegram.org/file/bot${token}/${fileData.result.file_path}`
    const fileResponse = await fetch(downloadUrl)
    const fileBuffer = await fileResponse.arrayBuffer()

    // 3. Upload to Supabase Storage
    const ext = fileData.result.file_path.split('.').pop() || 'jpg'
    const fileName = `${prefix}/${botId}/${Math.random().toString(36).substring(2)}.${ext}`
    
    const { error: uploadError } = await supabase.storage
      .from('telegram_media')
      .upload(fileName, fileBuffer, {
        contentType: fileResponse.headers.get('content-type') || 'application/octet-stream',
        upsert: false
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return null
    }

    const { data: { publicUrl } } = supabase.storage
      .from('telegram_media')
      .getPublicUrl(fileName)

    return publicUrl
  } catch (err) {
    console.error('Media download/upload failed:', err)
    return null
  }
}

export async function POST(req: NextRequest) {
  try {
    // 1. Get the bot_id from the query parameters
    const searchParams = req.nextUrl.searchParams
    const botId = searchParams.get('bot_id')

    if (!botId) {
      return NextResponse.json({ error: 'Missing bot_id parameter' }, { status: 400 })
    }

    // 2. Parse the Telegram Update object
    const update = await req.json()

    // Fetch bot data (token, name) for API calls
    const { data: botData } = await supabase
      .from('bots')
      .select('token, name, bot_id')
      .eq('id', botId)
      .single()

    // =============================================
    // HANDLE: my_chat_member (bot added/removed from group)
    // =============================================
    if (update.my_chat_member) {
      const chatMember = update.my_chat_member
      const chat = chatMember.chat
      const newStatus = chatMember.new_chat_member?.status // 'member', 'administrator', 'left', 'kicked'

      if (['group', 'supergroup', 'channel'].includes(chat.type)) {
        if (['member', 'administrator'].includes(newStatus)) {
          // Bot was ADDED to a group — upsert group info
          await supabase.from('telegram_groups').upsert({
            id: chat.id,
            bot_id: botId,
            title: chat.title || 'Untitled Group',
            type: chat.type === 'supergroup' && chat.is_forum ? 'forum' : chat.type,
            username: chat.username || null,
            is_forum: chat.is_forum || false,
            is_admin: newStatus === 'administrator',
            status: 'active',
            created_at: new Date().toISOString()
          }, { onConflict: 'id' })

          // Fetch additional details from Telegram API
          if (botData?.token) {
            try {
              let updatePayload: any = {}

              // 1. Get member count
              const countRes = await fetch(`https://api.telegram.org/bot${botData.token}/getChatMemberCount?chat_id=${chat.id}`)
              const countData = await countRes.json()
              if (countData.ok) {
                updatePayload.member_count = countData.result
              }

              // 2. Get full chat details (description, invite_link)
              const chatRes = await fetch(`https://api.telegram.org/bot${botData.token}/getChat?chat_id=${chat.id}`)
              const fullChatData = await chatRes.json()
              if (fullChatData.ok && fullChatData.result) {
                if (fullChatData.result.description) updatePayload.description = fullChatData.result.description
                if (fullChatData.result.invite_link) updatePayload.invite_link = fullChatData.result.invite_link
              }

              if (Object.keys(updatePayload).length > 0) {
                await supabase.from('telegram_groups')
                  .update(updatePayload)
                  .eq('id', chat.id)
              }
            } catch (e) {
              console.error('Failed to fetch additional chat info:', e)
            }
          }

        } else if (['left', 'kicked'].includes(newStatus)) {
          // Bot was REMOVED from the group
          await supabase.from('telegram_groups')
            .update({ status: 'inactive' })
            .eq('id', chat.id)
        }
      }
    }

    // =============================================
    // HANDLE: Messages (DM + Group)
    // =============================================
    if (update.message) {
      const msg = update.message
      const chatId = msg.chat.id
      const chatType = msg.chat.type // 'private', 'group', 'supergroup', 'channel'
      const text = msg.text || msg.caption || ''
      const fromUser = msg.from

      let chatName = "Unknown Chat";
      if (chatType === "private") {
        chatName = [msg.chat.first_name, msg.chat.last_name].filter(Boolean).join(" ");
      } else if (['group', 'supergroup', 'channel'].includes(chatType)) {
        chatName = msg.chat.title || "Unknown Chat";
      }

      const senderName = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") || "Unknown Sender";
      
      console.log(`[${chatName}] ${senderName}: ${text}`);

      // Determine message type & download media
      let msgType = 'text'
      let mediaUrl: string | null = null
      
      if (msg.photo && botData?.token) {
        msgType = 'photo'
        // Get the largest photo (last in array)
        const largestPhoto = msg.photo[msg.photo.length - 1]
        mediaUrl = await downloadAndUploadMedia(botData.token, largestPhoto.file_id, botId, chatType === 'private' ? 'dm' : 'group')
      } else if (msg.video && botData?.token) {
        msgType = 'video'
        mediaUrl = await downloadAndUploadMedia(botData.token, msg.video.file_id, botId, chatType === 'private' ? 'dm' : 'group')
      } else if (msg.document && botData?.token) {
        msgType = 'file'
        mediaUrl = await downloadAndUploadMedia(botData.token, msg.document.file_id, botId, chatType === 'private' ? 'dm' : 'group')
      } else if (msg.sticker) {
        msgType = 'sticker'
      } else if (msg.voice && botData?.token) {
        msgType = 'voice'
        mediaUrl = await downloadAndUploadMedia(botData.token, msg.voice.file_id, botId, chatType === 'private' ? 'dm' : 'group')
      }

      const senderPhotoUrl = null // We will extract this via background job or just rely on existing if needed. Or we can just use the name for now. Wait, I should add sender_photo_url logic but since fetching requires await getProfilePhotos which might delay webhook, I'll pass for now or just fetch it if needed. Actually we'll get it from customerMap in UI for DMs, and for groups, we only have senderName if they aren't registered.

      // Save message to telegram_messages
      const { error: insertError } = await supabase.from('telegram_messages').insert({
        bot_id: botData?.bot_id || botId,
        chat_id: chatId,
        sender_type: 'customer',
        message_type: msgType,
        text: text,
        media_url: mediaUrl
      })

      if (insertError) {
        console.error('Error inserting message:', insertError)
      }

      // ---- DM specific logic ----
      if (chatType === 'private') {
        // Check if it's a /start command to save customer
        if (text.startsWith('/start') && fromUser) {
          let profilePhotoUrl = null;
          if (botData?.token) {
            try {
              const pRes = await fetch(`https://api.telegram.org/bot${botData.token}/getUserProfilePhotos?user_id=${fromUser.id}&limit=1`)
              const pData = await pRes.json()
              if (pData.ok && pData.result.total_count > 0) {
                const fileId = pData.result.photos[0][0].file_id
                profilePhotoUrl = await downloadAndUploadMedia(botData.token, fileId, botId, 'profiles')
              }
            } catch (e) {
              console.error('Failed to fetch user profile photo', e)
            }
          }

          const customerPayload: any = {
            bot_id: botId,
            id: fromUser.id,
            first_name: fromUser.first_name,
            username: fromUser.username || null,
            status: 'active'
          };

          await supabase.from('telegram_customers').upsert(customerPayload, { onConflict: 'id' })
        }

        // Auto-reply logic (Welcome message & Custom commands)
        if (text && botData?.token) {
          try {
            // Fetch all commands for the bot
            const { data: commands } = await supabase
              .from('bot_commands')
              .select('keyword, responses')
              .eq('bot_id', botId)

            let matchedResponses: string[] = []

            if (commands) {
              const userText = text.trim().toLowerCase()
              const matchedCommand = commands.find(c => {
                const kw = c.keyword.trim().toLowerCase()
                return userText === kw || (kw.startsWith('/') && userText.startsWith(kw + ' '))
              })

              if (matchedCommand && matchedCommand.responses && matchedCommand.responses.length > 0) {
                matchedResponses = matchedCommand.responses
              }
            }

            if (matchedResponses.length === 0 && text.startsWith('/start')) {
              matchedResponses = [`สวัสดีคุณ ${fromUser?.first_name || ''} 👋\n\nยินดีต้อนรับเข้าสู่บริการของ ${botData.name || 'เรา'} ครับ/ค่ะ \nหากมีข้อสงสัยหรือต้องการสอบถามข้อมูล สามารถพิมพ์ข้อความทิ้งไว้ได้เลย แอดมินจะรีบมาตอบกลับนะครับ 😊`]
            }

            if (matchedResponses.length > 0) {
              for (const replyText of matchedResponses) {
                if (!replyText.trim()) continue

                await fetch(`https://api.telegram.org/bot${botData.token}/sendMessage`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    chat_id: chatId,
                    text: replyText,
                    parse_mode: 'HTML'
                  })
                })

                await supabase.from('telegram_messages').insert({
                  bot_id: botData.bot_id,
                  chat_id: chatId,
                  sender_type: 'bot',
                  message_type: 'text',
                  text: replyText
                })
              }
            }
          } catch (err) {
            console.error('Failed to process auto-reply:', err)
          }
        }
      }

      // ---- Group specific logic ----
      if (['group', 'supergroup'].includes(chatType)) {
        // Update group info if we don't have it yet
        await supabase.from('telegram_groups').upsert({
          id: chatId,
          bot_id: botId,
          title: msg.chat.title || 'Untitled Group',
          type: msg.chat.type === 'supergroup' && msg.chat.is_forum ? 'forum' : msg.chat.type,
          username: msg.chat.username || null,
          is_forum: msg.chat.is_forum || false,
          status: 'active'
        }, { onConflict: 'id' })

        // Track new members joining the group
        if (msg.new_chat_members && msg.new_chat_members.length > 0) {
          for (const member of msg.new_chat_members) {
            if (member.is_bot) continue // Skip bots
            
            let profilePhotoUrl = null;
            if (botData?.token) {
              try {
                const pRes = await fetch(`https://api.telegram.org/bot${botData.token}/getUserProfilePhotos?user_id=${member.id}&limit=1`)
                const pData = await pRes.json()
                if (pData.ok && pData.result.total_count > 0) {
                  const fileId = pData.result.photos[0][0].file_id
                  profilePhotoUrl = await downloadAndUploadMedia(botData.token, fileId, botId, 'profiles')
                }
              } catch (e) {
                console.error('Failed to fetch user profile photo', e)
              }
            }

            const customerPayload: any = {
              bot_id: botId,
              id: member.id,
              first_name: member.first_name,
              username: member.username || null,
            };

            // Upsert customer
            await supabase.from('telegram_customers').upsert(customerPayload, { onConflict: 'id' })

            // Add to group_members
            await supabase.from('group_members').upsert({
              chat_id: chatId,
              user_id: member.id,
              joined_at: new Date().toISOString()
            }, { onConflict: 'id' })
          }
        }

        // Auto-reply in groups (only for commands starting with /)
        if (text.startsWith('/') && botData?.token) {
          try {
            const { data: commands } = await supabase
              .from('bot_commands')
              .select('keyword, responses')
              .eq('bot_id', botId)

            if (commands) {
              const userText = text.trim().toLowerCase().split('@')[0] // Remove @botname
              const matchedCommand = commands.find(c => {
                const kw = c.keyword.trim().toLowerCase()
                return userText === kw
              })

              if (matchedCommand && matchedCommand.responses && matchedCommand.responses.length > 0) {
                for (const replyText of matchedCommand.responses) {
                  if (!replyText.trim()) continue

                  await fetch(`https://api.telegram.org/bot${botData.token}/sendMessage`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      chat_id: chatId,
                      text: replyText,
                      parse_mode: 'HTML'
                    })
                  })

                  await supabase.from('telegram_messages').insert({
                    bot_id: botData.bot_id,
                    chat_id: chatId,
                    sender_type: 'bot',
                    message_type: 'text',
                    text: replyText
                  })
                }
              }
            }
          } catch (err) {
            console.error('Failed to process group auto-reply:', err)
          }
        }
      }
    }

    // Always return 200 OK to Telegram, otherwise it will retry (Pending updates)
    return NextResponse.json({ ok: true })
    
  } catch (err: any) {
    console.error('Webhook Error:', err)
    // Even on error, it's sometimes better to return 200 so Telegram stops retrying,
    // but returning 500 lets you see the error in getWebhookInfo.
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

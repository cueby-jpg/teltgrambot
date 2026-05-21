'use client'

import { useState, useRef, useEffect } from 'react'

type MsgType = 'text' | 'photo' | 'video' | 'file' | 'sticker' | 'voice' | 'location' | 'poll' | 'contact'
type ContactType = 'bot' | 'person' | 'business'

interface SavedContact {
  id: number
  name: string
  username?: string
  phone?: string
  type: ContactType
  description?: string
}

interface ChatMsg {
  id: number
  sender: 'customer' | 'admin'
  type: MsgType
  text: string
  time: string
  timestamp: string
  mediaUrl?: string
  fileName?: string
  contactName?: string
  contactPhone?: string
  contactUsername?: string
  contactType?: ContactType
  senderName?: string
  senderPhotoUrl?: string
}

const initialContacts: SavedContact[] = [
  { id: 1, name: 'Tuga Support Bot', username: 'tuga_support_bot', type: 'bot', description: 'บอทซัพพอร์ตลูกค้า 24 ชม.' },
  { id: 2, name: 'Tuga Shop Bot', username: 'tuga_shop_bot', type: 'bot', description: 'บอทสั่งซื้อสินค้าและเช็คออเดอร์' },
  { id: 3, name: 'Tuga Payment Bot', username: 'tuga_pay_bot', type: 'bot', description: 'บอทรับชำระเงินผ่าน Telegram Stars' },
  { id: 4, name: 'แอดมินสมหญิง', username: 'admin_somying', phone: '081-234-5678', type: 'person', description: 'หัวหน้าฝ่ายขาย' },
  { id: 5, name: 'Tuga Official', username: 'tuga_official', type: 'business', description: 'บัญชีธุรกิจหลัก' },
]

const contactTypeLabels: Record<ContactType, string> = {
  bot: 'บอท',
  person: 'บุคคล',
  business: 'ธุรกิจ',
}

const contactTypeColors: Record<ContactType, string> = {
  bot: 'bg-indigo-100 text-indigo-700',
  person: 'bg-blue-100 text-blue-700',
  business: 'bg-purple-100 text-purple-700',
}

const attachmentOptions = [
  { type: 'photo' as MsgType, label: 'รูปภาพ', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z', color: 'text-blue-600 bg-blue-50' },
  { type: 'video' as MsgType, label: 'วิดีโอ', icon: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z', color: 'text-purple-600 bg-purple-50' },
  { type: 'file' as MsgType, label: 'ไฟล์/เอกสาร', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', color: 'text-orange-600 bg-orange-50' },
  { type: 'sticker' as MsgType, label: 'สติกเกอร์', icon: 'M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'text-yellow-600 bg-yellow-50' },
  { type: 'voice' as MsgType, label: 'ข้อความเสียง', icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z', color: 'text-red-600 bg-red-50' },
  { type: 'location' as MsgType, label: 'พิกัด/สถานที่', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z', color: 'text-green-600 bg-green-50' },
  { type: 'poll' as MsgType, label: 'โพลล์/แบบสอบถาม', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', color: 'text-indigo-600 bg-indigo-50' },
  { type: 'contact' as MsgType, label: 'ผู้ติดต่อ', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z', color: 'text-teal-600 bg-teal-50' },
]

import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import Swal from 'sweetalert2'

// Native image compression using Canvas API
const compressImage = (file: File, maxSizeMB: number, maxWidthOrHeight: number): Promise<File> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidthOrHeight || height > maxWidthOrHeight) {
          if (width > height) {
            height = Math.round((height * maxWidthOrHeight) / width);
            width = maxWidthOrHeight;
          } else {
            width = Math.round((width * maxWidthOrHeight) / height);
            height = maxWidthOrHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(file);

        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.85;
        const targetSize = maxSizeMB * 1024 * 1024;
        
        const tryCompress = (q: number) => {
          canvas.toBlob((blob) => {
            if (!blob) return resolve(file);
            
            if (blob.size <= targetSize || q <= 0.5) {
              const compressedFile = new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              });
              resolve(compressedFile);
            } else {
              tryCompress(q - 0.1);
            }
          }, 'image/jpeg', q);
        };
        
        tryCompress(quality);
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

function MessageBubble({ msg, isGroup }: { msg: ChatMsg, isGroup?: boolean }) {
  const isAdmin = msg.sender === 'admin'
  const bubbleClass = isAdmin
    ? 'bg-green-600 text-white rounded-br-md'
    : 'bg-white text-gray-900 shadow-sm rounded-bl-md'
  const timeClass = isAdmin ? 'text-green-100' : 'text-gray-400'

  const renderMedia = () => {
    switch (msg.type) {
      case 'photo':
        return (
          <div className="mb-1 -mx-1 -mt-1 rounded-t-xl overflow-hidden bg-gray-100 flex items-center justify-center relative min-h-16">
            {msg.mediaUrl && msg.mediaUrl.startsWith('http') ? (
              <img 
                src={msg.mediaUrl} 
                alt="Photo" 
                className="w-full h-auto object-contain max-h-[350px]" 
                onError={(e) => {
                  if (e.currentTarget.src !== 'https://placehold.co/400x300?text=Image+Not+Found') {
                    e.currentTarget.src = 'https://placehold.co/400x300?text=Image+Not+Found';
                  }
                }}
              />
            ) : (
              <div className="h-40 flex items-center justify-center w-full">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
        )
      case 'video':
        return (
          <div className="mb-1 -mx-1 -mt-1 rounded-t-xl overflow-hidden bg-gray-900 flex items-center justify-center relative">
            {msg.mediaUrl ? (
              <video src={msg.mediaUrl} controls className="w-full h-auto max-h-96 object-contain" />
            ) : (
              <div className="h-40 flex items-center justify-center w-full">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center z-10">
                  <svg className="w-6 h-6 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        )
      case 'file':
        return (
          <div className={`flex items-center gap-2 mb-1 p-2 rounded-lg ${isAdmin ? 'bg-green-700/30' : 'bg-gray-50'}`}>
            <svg className="w-8 h-8 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium truncate">{msg.fileName || 'Document'}</p>
              {msg.mediaUrl ? (
                <a href={msg.mediaUrl} target="_blank" rel="noreferrer" className={`text-[10px] underline ${isAdmin ? 'text-green-200' : 'text-blue-500'}`}>ดาวน์โหลดไฟล์</a>
              ) : (
                <p className={`text-[10px] ${isAdmin ? 'text-green-200' : 'text-gray-400'}`}>ไฟล์เอกสาร</p>
              )}
            </div>
          </div>
        )
      case 'sticker':
        return (
          <div className="text-5xl mb-1 text-center">😊</div>
        )
      case 'voice':
        return (
          <div className={`flex items-center gap-2 mb-1 p-1.5 rounded-full ${isAdmin ? 'bg-green-700/30' : 'bg-gray-50'}`}>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center ${isAdmin ? 'bg-white/20' : 'bg-green-100'}`}>
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
            </div>
            <div className="flex-1 flex items-center gap-0.5">
              {[3,5,8,4,7,9,6,4,7,5,3,6,8,5,3].map((h, i) => (
                <div key={i} className={`w-1 rounded-full ${isAdmin ? 'bg-green-200' : 'bg-green-400'}`} style={{ height: h * 2 + 'px' }} />
              ))}
            </div>
            <span className={`text-[10px] mr-1 ${isAdmin ? 'text-green-200' : 'text-gray-400'}`}>0:12</span>
          </div>
        )
      case 'location':
        return (
          <div className="mb-1 -mx-1 -mt-1 rounded-t-xl overflow-hidden bg-green-100 h-32 flex items-center justify-center">
            <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
        )
      case 'poll':
        return (
          <div className="mb-1 space-y-1.5">
            <p className="font-medium text-xs">📊 คุณพอใจบริการไหม?</p>
            {['พอใจมาก', 'พอใจ', 'ปานกลาง'].map((opt, i) => (
              <div key={i} className={`rounded-md px-2 py-1 text-[11px] ${isAdmin ? 'bg-green-700/30' : 'bg-gray-50 border'}`}>
                {opt}
              </div>
            ))}
          </div>
        )
      case 'contact':
        return (
          <div className={`flex items-center gap-2 mb-1 p-2 rounded-lg ${isAdmin ? 'bg-green-700/30' : 'bg-gray-50'}`}>
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              {msg.contactType === 'bot' ? (
                <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              ) : (
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{msg.contactName || 'ไม่ระบุชื่อ'}</p>
              <p className={`text-[10px] ${isAdmin ? 'text-green-200' : 'text-gray-400'} truncate`}>
                {msg.contactUsername ? '@' + msg.contactUsername : msg.contactPhone || ''}
              </p>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className={`flex ${isAdmin ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm break-words flex flex-col ${bubbleClass}`}>
        {!isAdmin && isGroup && msg.senderName && (
          <span className="text-[11px] font-semibold text-green-600 mb-1 leading-tight">{msg.senderName}</span>
        )}
        {renderMedia()}
        {msg.text && <p className="leading-snug">{msg.text}</p>}
        <p className={`text-[10px] mt-1 ${timeClass} self-end`}>{msg.time}</p>
      </div>
    </div>
  )
}

export default function BotChatPage() {
  const params = useParams()
  const botIdParam = params.id as string
  const supabase = createClient()
  
  const [botData, setBotData] = useState<any>(null)
  const [selectedChat, setSelectedChat] = useState<string | null>(null)
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<Record<string, ChatMsg[]>>({})
  const [showAttachMenu, setShowAttachMenu] = useState(false)
  const [showContactPicker, setShowContactPicker] = useState(false)
  const [contacts, setContacts] = useState<SavedContact[]>(initialContacts)
  const [editingContact, setEditingContact] = useState<SavedContact | null>(null)
  const [customersMap, setCustomersMap] = useState<Record<string, any>>({})
  const [groupsMap, setGroupsMap] = useState<Record<string, any>>({})
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})
  const attachRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const selectedChatRef = useRef<string | null>(null)
  const [uploadType, setUploadType] = useState<MsgType>('photo')
  const [isUploading, setIsUploading] = useState(false)

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior })
    }, 50)
  }

  // Scroll instantly when changing chats
  useEffect(() => {
    scrollToBottom('auto')
  }, [selectedChat])

  // Scroll smoothly when new messages arrive
  useEffect(() => {
    scrollToBottom('smooth')
  }, [chatMessages])

  // Keep a ref of selectedChat for closures
  useEffect(() => {
    selectedChatRef.current = selectedChat
    
    // Clear unread count when opening a chat
    if (selectedChat && chatMessages[selectedChat] && botData?.bot_id) {
      const msgs = chatMessages[selectedChat]
      if (msgs.length > 0) {
        const lastMsg = msgs[msgs.length - 1]
        const stored = JSON.parse(localStorage.getItem('chat_reads_' + botData.bot_id) || '{}')
        stored[selectedChat] = Math.max(stored[selectedChat] || 0, lastMsg.id)
        localStorage.setItem('chat_reads_' + botData.bot_id, JSON.stringify(stored))
        
        setUnreadCounts(prev => ({ ...prev, [selectedChat]: 0 }))
      }
    }
  }, [selectedChat, chatMessages, botData?.bot_id])

  useEffect(() => {
    // ดึงข้อมูลบอตและข้อมูล metadata
    const fetchData = async () => {
      const { data: bot } = await supabase.from('bots').select('*').eq('id', botIdParam).single()
      if (bot) setBotData(bot)

      // Fetch customers
      const { data: cData } = await supabase.from('telegram_customers').select('id, first_name, username').eq('bot_id', botIdParam)
      if (cData) {
        const cMap: Record<string, any> = {}
        cData.forEach(c => cMap[String(c.id)] = c)
        setCustomersMap(cMap)
      }

      // Fetch groups
      const { data: gData } = await supabase.from('telegram_groups').select('id, title, type').eq('bot_id', botIdParam)
      if (gData) {
        const gMap: Record<string, any> = {}
        gData.forEach(g => gMap[String(g.id)] = g)
        setGroupsMap(gMap)
      }
    }
    fetchData()
  }, [botIdParam])

  useEffect(() => {
    if (!botData?.bot_id) return

    let subscription: any;

    const loadMessages = async () => {
      const { data } = await supabase
        .from('telegram_messages')
        .select('*')
        .eq('bot_id', botData.bot_id)
        .order('created_at', { ascending: true })

      if (data) {
        // จัดกลุ่มข้อความตาม chat_id
        const grouped: Record<string, ChatMsg[]> = {}
        data.forEach(msg => {
          const chatIdStr = String(msg.chat_id)
          if (!grouped[chatIdStr]) grouped[chatIdStr] = []
          
          const timeStr = new Date(msg.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
          
          grouped[chatIdStr].push({
            id: msg.id,
            sender: msg.sender_type as 'customer' | 'admin',
            type: msg.message_type as MsgType,
            text: msg.text || '',
            time: timeStr,
            timestamp: msg.created_at,
            mediaUrl: msg.media_url,
            senderName: msg.sender_name,
            senderPhotoUrl: msg.sender_photo_url
          })
        })
        
        // Calculate unread counts
        const storedReads = JSON.parse(localStorage.getItem('chat_reads_' + botData.bot_id) || '{}')
        const unreads: Record<string, number> = {}
        data.forEach(msg => {
          if (msg.sender_type !== 'admin') {
            const chatIdStr = String(msg.chat_id)
            const lastRead = storedReads[chatIdStr] || 0
            if (msg.id > lastRead) {
              unreads[chatIdStr] = (unreads[chatIdStr] || 0) + 1
            }
          }
        })
        setUnreadCounts(unreads)
        setChatMessages(grouped)
      }

      // Realtime
      subscription = supabase
        .channel(`chat_channel_${botData.bot_id}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'telegram_messages', filter: `bot_id=eq.${botData.bot_id}` }, (payload) => {
          const newDbMsg = payload.new
          const chatIdStr = String(newDbMsg.chat_id)
          const timeStr = new Date(newDbMsg.created_at).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
          
          const newMsg: ChatMsg = {
            id: newDbMsg.id,
            sender: newDbMsg.sender_type,
            type: newDbMsg.message_type,
            text: newDbMsg.text || '',
            time: timeStr,
            timestamp: newDbMsg.created_at,
            mediaUrl: newDbMsg.media_url,
            senderName: newDbMsg.sender_name,
            senderPhotoUrl: newDbMsg.sender_photo_url
          }

          setChatMessages(prev => ({
            ...prev,
            [chatIdStr]: [...(prev[chatIdStr] || []), newMsg],
          }))

          // Handle Notification and Unread Count for incoming customer messages
          if (newDbMsg.sender_type !== 'admin') {
            if (selectedChatRef.current === chatIdStr) {
              // Update local storage directly if we are currently reading this chat
              const stored = JSON.parse(localStorage.getItem('chat_reads_' + botData.bot_id) || '{}')
              stored[chatIdStr] = Math.max(stored[chatIdStr] || 0, newDbMsg.id)
              localStorage.setItem('chat_reads_' + botData.bot_id, JSON.stringify(stored))
            } else {
              // Increment unread count
              setUnreadCounts(prev => ({ ...prev, [chatIdStr]: (prev[chatIdStr] || 0) + 1 }))
              
              // Find chat name for Toast
              setCustomersMap(prevC => {
                setGroupsMap(prevG => {
                  const cust = prevC[chatIdStr]
                  const grp = prevG[chatIdStr]
                  const displayName = grp?.title || (cust?.first_name ? `${cust.first_name}`.trim() : chatIdStr)
                  
                  // Show Toast Notification
                  Swal.fire({
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 4000,
                    icon: 'info',
                    title: `ข้อความใหม่จาก ${displayName}`,
                    text: newDbMsg.text ? (newDbMsg.text.length > 30 ? newDbMsg.text.substring(0, 30) + '...' : newDbMsg.text) : 'ส่งไฟล์แนบมา',
                    timerProgressBar: true,
                    didOpen: (toast) => {
                      toast.addEventListener('mouseenter', Swal.stopTimer)
                      toast.addEventListener('mouseleave', Swal.resumeTimer)
                      toast.style.cursor = 'pointer'
                      toast.onclick = () => setSelectedChat(chatIdStr)
                    }
                  })
                  return prevG
                })
                return prevC
              })

              // Play subtle notification sound
              const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3')
              audio.volume = 0.5
              audio.play().catch(e => console.log('Audio autoplay prevented by browser policy'))
            }
          }
        })
        .subscribe()
    }
    loadMessages()

    return () => { if (subscription) supabase.removeChannel(subscription) }
  }, [botData?.bot_id])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (attachRef.current && !attachRef.current.contains(e.target as Node)) {
        setShowAttachMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const sendMessage = async (type: MsgType = 'text', extra?: Partial<ChatMsg>) => {
    if (type === 'text' && !chatInput.trim()) return
    if (!selectedChat || !botData) return

    const textToSend = type === 'text' ? chatInput.trim() : (extra?.text || '')
    
    // 1. บันทึกลง Supabase ทันที เพื่อให้แสดงบนหน้าจอแอดมิน
    const { data: insertedMsg } = await supabase.from('telegram_messages').insert({
      bot_id: botData.bot_id,
      chat_id: selectedChat,
      sender_type: 'admin',
      message_type: type,
      text: textToSend,
      media_url: extra?.mediaUrl || null
    }).select().single()

    // 2. ยิง API ของ Telegram
    if (botData.token) {
      try {
        let tgMethod = 'sendMessage'
        let tgPayload: any = {
          chat_id: selectedChat,
        }

        if (type === 'text') {
           tgMethod = 'sendMessage'
           tgPayload.text = textToSend
        } else if (type === 'photo' && extra?.mediaUrl) {
           tgMethod = 'sendPhoto'
           tgPayload.photo = extra.mediaUrl
           if (textToSend) tgPayload.caption = textToSend
        } else if (type === 'video' && extra?.mediaUrl) {
           tgMethod = 'sendVideo'
           tgPayload.video = extra.mediaUrl
           if (textToSend) tgPayload.caption = textToSend
        } else if (type === 'file' && extra?.mediaUrl) {
           tgMethod = 'sendDocument'
           tgPayload.document = extra.mediaUrl
           if (textToSend) tgPayload.caption = textToSend
        } else {
           tgMethod = 'sendMessage'
           tgPayload.text = textToSend || `(Sent a ${type})`
        }

        await fetch('/api/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: botData.token,
            method: tgMethod,
            payload: tgPayload
          })
        })
      } catch (err) {
        console.error('Failed to send to Telegram API', err)
      }
    }

    setChatInput('')
    setShowAttachMenu(false)
  }

  const handleAttachment = (type: MsgType) => {
    if (type === 'contact') {
      setShowAttachMenu(false)
      setShowContactPicker(true)
      return
    }
    
    if (['photo', 'video', 'file'].includes(type)) {
      setUploadType(type)
      if (fileInputRef.current) {
        if (type === 'photo') fileInputRef.current.accept = 'image/*'
        else if (type === 'video') fileInputRef.current.accept = 'video/*'
        else fileInputRef.current.accept = '*/*'
        fileInputRef.current.click()
      }
      setShowAttachMenu(false)
      return
    }

    const mockData: Record<MsgType, Partial<ChatMsg>> = {
      photo: {}, video: {}, file: {}, // Handled above
      sticker: { text: '😊 สติกเกอร์' },
      voice: { text: '(ข้อความเสียง)' },
      location: { text: 'พิกัดสถานที่ 13.7563° N, 100.5018° E' },
      poll: { text: '(โพลล์)' },
      contact: { text: '' },
      text: {},
    }
    sendMessage(type, mockData[type])
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Ask for caption first using SweetAlert2
    const { value: caption, isDismissed } = await Swal.fire({
      title: 'เพิ่มคำบรรยาย (ไม่บังคับ)',
      input: 'textarea',
      inputValue: chatInput,
      inputPlaceholder: 'พิมพ์ข้อความที่นี่...',
      showCancelButton: true,
      confirmButtonText: 'อัปโหลด',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#16a34a'
    });

    if (isDismissed) {
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    setChatInput('')
    setIsUploading(true)
    Swal.fire({
      title: 'กำลังเตรียมไฟล์...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    })

    let fileToUpload = file;

    // Compress image if applicable
    if (file.type.startsWith('image/') && !file.type.includes('gif')) {
      try {
        Swal.update({ title: 'กำลังบีบอัดรูปภาพ...' })
        fileToUpload = await compressImage(file, 1, 1920)
      } catch (err) {
        console.error('Image compression failed', err)
      }
    }

    Swal.update({ title: 'กำลังอัปโหลด...' })

    const fileExt = fileToUpload.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `chat/${botIdParam}/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('telegram_media')
      .upload(filePath, fileToUpload)

    if (uploadError) {
      Swal.fire('ข้อผิดพลาด', 'Upload failed: ' + uploadError.message, 'error')
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('telegram_media')
      .getPublicUrl(filePath)

    await sendMessage(uploadType, { mediaUrl: publicUrl, fileName: file.name, text: caption || '' })
    Swal.close()
    setIsUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const sendContact = (contact: SavedContact) => {
    sendMessage('contact', {
      text: '',
      contactName: contact.name,
      contactPhone: contact.phone,
      contactUsername: contact.username,
      contactType: contact.type,
    })
    setShowContactPicker(false)
  }

  const saveContact = (contact: SavedContact) => {
    if (contact.id && contacts.find(c => c.id === contact.id)) {
      setContacts(prev => prev.map(c => c.id === contact.id ? contact : c))
    } else {
      setContacts(prev => [...prev, { ...contact, id: Date.now() }])
    }
    setEditingContact(null)
  }

  const deleteContact = (id: number) => {
    setContacts(prev => prev.filter(c => c.id !== id))
  }

  return (
    <div className="flex h-full w-full gap-0 lg:gap-4">
      <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
      {/* Contact List */}
      <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-72 bg-white sm:rounded-lg shadow flex-shrink-0 overflow-hidden`}>
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">รายการแชท</h2>
          <p className="text-xs text-gray-500 mt-1">{Object.keys(chatMessages).length} การสนทนา</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {Object.entries(chatMessages)
            .sort(([, msgsA], [, msgsB]) => {
              const lastA = msgsA[msgsA.length - 1]
              const lastB = msgsB[msgsB.length - 1]
              return new Date(lastB.timestamp).getTime() - new Date(lastA.timestamp).getTime()
            })
            .map(([chatId, msgs]) => {
            const customer = customersMap[chatId]
            const group = groupsMap[chatId]
            const displayName = group?.title || (customer?.first_name 
              ? `${customer.first_name}`.trim() 
              : chatId)
            
            const profilePhotoUrl = group?.profile_photo_url || customer?.profile_photo_url
            const avatarInitial = displayName.replace('@', '').charAt(0).toUpperCase()
            const isGroup = !!group
            
            let tagLabel = 'แชทส่วนตัว'
            let tagColor = 'bg-green-100 text-green-700'
            let avatarColor = 'bg-green-100 text-green-700'
            if (isGroup) {
              if (group.type === 'channel') {
                tagLabel = 'ช่อง'
                tagColor = 'bg-purple-100 text-purple-700'
                avatarColor = 'bg-purple-100 text-purple-700'
              } else {
                tagLabel = 'กลุ่ม'
                tagColor = 'bg-blue-100 text-blue-700'
                avatarColor = 'bg-blue-100 text-blue-700'
              }
            }

            const lastMsg = msgs[msgs.length - 1]
            const preview = lastMsg.type === 'text' ? lastMsg.text :
              lastMsg.type === 'photo' ? '📷 รูปภาพ' :
              lastMsg.type === 'video' ? '🎬 วิดีโอ' :
              lastMsg.type === 'file' ? '📎 ' + (lastMsg.fileName || 'ไฟล์') :
              lastMsg.type === 'sticker' ? '😊 สติกเกอร์' :
              lastMsg.type === 'voice' ? '🎙️ ข้อความเสียง' :
              lastMsg.type === 'location' ? '📍 พิกัด' :
              lastMsg.type === 'poll' ? '📊 โพลล์' :
              lastMsg.type === 'contact' ? '👤 ผู้ติดต่อ' : lastMsg.text
            return (
              <button
                key={chatId}
                onClick={() => setSelectedChat(chatId)}
                className={`w-full text-left px-4 py-3 border-b hover:bg-gray-50 transition ${
                  selectedChat === chatId ? 'bg-green-50 border-l-4 border-l-green-600' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden ${avatarColor}`}>
                    {profilePhotoUrl ? (
                      <img src={profilePhotoUrl} alt={displayName} className="w-full h-full object-cover" />
                    ) : isGroup ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    ) : (
                      <span className="font-semibold text-sm">{avatarInitial}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <p className="text-sm font-medium text-gray-900 truncate pr-2">{displayName}</p>
                      <span className="text-xs text-gray-400 flex-shrink-0">{lastMsg.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-medium ${tagColor}`}>
                        {tagLabel}
                      </span>
                      {customer?.username && !isGroup && (
                        <span className="text-[10px] text-gray-400 truncate">@{customer.username}</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center mt-1">
                      <p className={`text-xs truncate pr-2 ${unreadCounts[chatId] ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                        {preview}
                      </p>
                      {unreadCounts[chatId] > 0 && (
                        <span className="flex-shrink-0 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                          {unreadCounts[chatId] > 99 ? '99+' : unreadCounts[chatId]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Chat Area */}
      {selectedChat ? (
        <div className="flex-1 flex flex-col bg-white sm:rounded-lg shadow overflow-hidden min-w-0">
          {/* Chat Header */}
          <div className="px-4 py-3 border-b flex items-center gap-3 bg-white">
            <button
              onClick={() => setSelectedChat(null)}
              className="md:hidden p-1 rounded-md hover:bg-gray-100"
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            {(() => {
              const customer = customersMap[selectedChat]
              const group = groupsMap[selectedChat]
              const isGroup = !!group
              const displayName = group?.title || (customer?.first_name 
                ? `${customer.first_name}`.trim() 
                : selectedChat)
              const profilePhotoUrl = group?.profile_photo_url || customer?.profile_photo_url
              const avatarInitial = displayName.replace('@', '').charAt(0).toUpperCase()
              
              let tagLabel = 'แชทส่วนตัว'
              let avatarColor = 'bg-green-100 text-green-700'
              if (isGroup) {
                if (group.type === 'channel') {
                  tagLabel = 'ช่อง'
                  avatarColor = 'bg-purple-100 text-purple-700'
                } else {
                  tagLabel = 'กลุ่ม'
                  avatarColor = 'bg-blue-100 text-blue-700'
                }
              }

              return (
                <div className="flex-1 flex items-center justify-between min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center flex-shrink-0 ${avatarColor}`}>
                      {profilePhotoUrl ? (
                        <img src={profilePhotoUrl} alt={displayName} className="w-full h-full object-cover" />
                      ) : isGroup ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      ) : (
                        <span className="font-semibold text-xs">{avatarInitial}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{displayName}</p>
                      <p className="text-[10px] text-green-600">ออนไลน์ • {tagLabel}</p>
                    </div>
                  </div>
                  
                  {/* Group Extra Features Button */}
                  {isGroup && (
                    <button 
                      onClick={() => Swal.fire('ฟีเจอร์กลุ่ม', 'ฟีเจอร์สำหรับกลุ่ม (เช่น เปิด/ปิดบอท, ตั้งค่าข้อความต้อนรับ) กำลังจะมาเร็วๆ นี้!', 'info')}
                      className="ml-2 flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-100 transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="hidden sm:inline">ตั้งค่ากลุ่ม</span>
                    </button>
                  )}
                </div>
              )
            })()}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-gray-50">
            {chatMessages[selectedChat]?.map((msg) => (
              <MessageBubble key={msg.id} msg={msg} isGroup={!!groupsMap[selectedChat]} />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-3 sm:px-4 py-3 border-t bg-white relative">
            {/* Attachment Menu */}
            {showAttachMenu && (
              <div ref={attachRef} className="absolute bottom-full left-3 right-3 mb-2 bg-white rounded-xl shadow-lg border p-3 grid grid-cols-4 gap-2 z-10">
                {attachmentOptions.map((opt) => (
                  <button
                    key={opt.type}
                    onClick={() => handleAttachment(opt.type)}
                    className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-gray-50 transition"
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${opt.color}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={opt.icon} />
                      </svg>
                    </div>
                    <span className="text-[10px] text-gray-600 text-center leading-tight">{opt.label}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowAttachMenu(prev => !prev)}
                className={`p-2 rounded-full transition flex-shrink-0 ${showAttachMenu ? 'bg-green-100 text-green-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') sendMessage() }}
                placeholder="พิมพ์ข้อความ..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-full text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <button
                onClick={() => sendMessage()}
                className="p-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition flex-shrink-0"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-white rounded-lg shadow">
          <div className="text-center">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p className="text-gray-400">เลือกการสนทนาเพื่อเริ่มแชท</p>
          </div>
        </div>
      )}

      {/* Contact Picker Modal */}
      {showContactPicker && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => { setShowContactPicker(false); setEditingContact(null) }}>
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-md max-h-[85vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  {editingContact ? (editingContact.id ? 'แก้ไขผู้ติดต่อ' : 'เพิ่มผู้ติดต่อ') : 'เลือกผู้ติดต่อ'}
                </h3>
                {!editingContact && <p className="text-xs text-gray-500 mt-0.5">เลือกบอท/บัญชีเพื่อส่งให้ลูกค้า</p>}
              </div>
              <button onClick={() => { setShowContactPicker(false); setEditingContact(null) }} className="p-1 hover:bg-gray-100 rounded-lg">
                <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            {editingContact ? (
              <div className="p-4 space-y-3 overflow-y-auto">
                <div>
                  <label className="text-xs font-medium text-gray-700">ชื่อ *</label>
                  <input
                    type="text"
                    value={editingContact.name}
                    onChange={(e) => setEditingContact({ ...editingContact, name: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="เช่น Tuga Support Bot"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">ประเภท</label>
                  <div className="grid grid-cols-3 gap-1.5 mt-1">
                    {(['bot', 'person', 'business'] as ContactType[]).map((t) => (
                      <button
                        key={t}
                        onClick={() => setEditingContact({ ...editingContact, type: t })}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition ${
                          editingContact.type === t ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {contactTypeLabels[t]}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">Username (Telegram)</label>
                  <div className="flex items-center mt-1">
                    <span className="px-3 py-2 bg-gray-100 border border-r-0 border-gray-200 rounded-l-lg text-sm text-gray-500">@</span>
                    <input
                      type="text"
                      value={editingContact.username || ''}
                      onChange={(e) => setEditingContact({ ...editingContact, username: e.target.value.replace(/^@/, '') })}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-r-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="tuga_support_bot"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">เบอร์โทรศัพท์ (ถ้ามี)</label>
                  <input
                    type="tel"
                    value={editingContact.phone || ''}
                    onChange={(e) => setEditingContact({ ...editingContact, phone: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="081-234-5678"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700">คำอธิบาย</label>
                  <textarea
                    value={editingContact.description || ''}
                    onChange={(e) => setEditingContact({ ...editingContact, description: e.target.value })}
                    rows={2}
                    className="w-full mt-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="หน้าที่ของบัญชีนี้..."
                  />
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setEditingContact(null)}
                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
                  >
                    ยกเลิก
                  </button>
                  <button
                    onClick={() => editingContact.name.trim() && saveContact(editingContact)}
                    disabled={!editingContact.name.trim()}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition disabled:opacity-50"
                  >
                    บันทึก
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Contact List */}
                <div className="flex-1 overflow-y-auto p-2">
                  {contacts.length === 0 ? (
                    <div className="p-6 text-center">
                      <svg className="w-10 h-10 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <p className="text-sm text-gray-500">ยังไม่มีผู้ติดต่อ</p>
                    </div>
                  ) : (
                    contacts.map((c) => (
                      <div key={c.id} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition group">
                        <button onClick={() => sendContact(c)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${contactTypeColors[c.type]}`}>
                            {c.type === 'bot' ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                            ) : c.type === 'business' ? (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-sm font-medium text-gray-900 truncate">{c.name}</p>
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${contactTypeColors[c.type]}`}>{contactTypeLabels[c.type]}</span>
                            </div>
                            {c.username && <p className="text-xs text-gray-500 truncate">@{c.username}</p>}
                            {c.description && <p className="text-[10px] text-gray-400 truncate mt-0.5">{c.description}</p>}
                          </div>
                        </button>
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                          <button
                            onClick={() => setEditingContact(c)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                            title="แก้ไข"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => { if (confirm('ลบผู้ติดต่อนี้?')) deleteContact(c.id) }}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                            title="ลบ"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                {/* Add Button */}
                <div className="p-3 border-t bg-gray-50">
                  <button
                    onClick={() => setEditingContact({ id: 0, name: '', type: 'bot' })}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    เพิ่มผู้ติดต่อใหม่
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

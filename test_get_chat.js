const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

async function run() {
  const { data: bot } = await supabase.from('bots').select('token').limit(1).single();
  if (!bot) return console.log('no bot');
  const token = bot.token;
  
  const { data: msg } = await supabase.from('telegram_messages').select('chat_id').limit(1);
  if (!msg || !msg.length) return console.log('no messages');
  const chatId = msg[0].chat_id;
  
  const res = await fetch(`https://api.telegram.org/bot${token}/getChat?chat_id=${chatId}`);
  const json = await res.json();
  console.log(JSON.stringify(json, null, 2));
}
run();

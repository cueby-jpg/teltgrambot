import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!)

async function test() {
  const { data, error } = await supabase.from('telegram_customers').select('id, first_name, last_name, username')
  console.log('Customers:', data)
  
  const { data: grp } = await supabase.from('telegram_groups').select('id, title, username')
  console.log('Groups:', grp)
}

test()

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://kxrzjpwtlgacmccsmulh.supabase.co' // URL ของพี่
const supabaseKey = 'sb_publishable_Aj8LgcWYSo2syWt-R_cPnQ_8kEplAn0' // Key ของพี่

// ต้องมีคำว่า export const แบบนี้ครับ
export const supabase = createClient(supabaseUrl, supabaseKey)
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hpilbbcjnhbtyytrhfas.supabase.co'
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhwaWxiYmNqbmhidHl5dHJoZmFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY0OTY3OTEsImV4cCI6MjEwMjA3Mjc5MX0.JBKX_YGO8p0woFedenqc4o45m7u48_thcjLEj0Ap0yo'

export const supabase = createClient(supabaseUrl, supabaseKey)
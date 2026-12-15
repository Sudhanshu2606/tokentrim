import { createClient } from "@supabase/supabase-js";

// Trim karo taaki koi extra space na rahe
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const supabaseAnonKey = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
).trim();

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

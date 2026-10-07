import { createClient } from "@supabase/supabase-js";
import WebSocket from "ws";

// Polyfill native WebSocket for Node.js 20 runtime
if (!globalThis.WebSocket) {
  globalThis.WebSocket = WebSocket as any;
}

export const SUPABASE_URL = process.env.SUPABASE_URL;
export const SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
export const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

export const supabaseServer = createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
  auth: {``
    persistSession: false,
  autoRefreshToken: false,
},
});

import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL = "https://osaqvbtlvujhliwzerkg.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_3R8XUxv0Irieiiu5ZGhlhg_9g4LMYMo";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export interface SupabaseUserProfile {
  id?: string;
  email: string;
  name: string;
  companyName: string;
  role: "shipper" | "carrier";
  location?: string;
  phone?: string;
  fleetType?: "Boats" | "Trucks" | "Both";
}

/**
 * Sign in using Supabase Auth
 */
export async function supabaseSignIn(email: string, password: string) {
  return await supabase.auth.signInWithPassword({
    email,
    password,
  });
}

/**
 * Sign up using Supabase Auth
 */
export async function supabaseSignUp(
  email: string,
  password: string,
  profile: Omit<SupabaseUserProfile, "email">
) {
  return await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: profile.name,
        companyName: profile.companyName,
        role: profile.role,
        location: profile.location || "Kochi",
        phone: profile.phone || "",
        fleetType: profile.fleetType || "Both",
      },
    },
  });
}

/**
 * Sign out of Supabase
 */
export async function supabaseSignOut() {
  return await supabase.auth.signOut();
}

/**
 * Get current session
 */
export async function getSupabaseSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

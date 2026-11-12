import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";
import { Platform } from "react-native";

const supabaseUrl = "https://tslriwwtgcnlaylwdyry.supabase.co";
const supabaseAnonKey = "sb_publishable_7nUjgOXVeK8PrF59EUY-jQ_LULwwJW9";

const isWebSSR = Platform.OS === "web" && typeof window === "undefined";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: isWebSSR ? undefined : AsyncStorage,
    autoRefreshToken: !isWebSSR,
    persistSession: !isWebSSR,
    detectSessionInUrl: false,
  },
});

// Garante que a sessão do Supabase se mantém atualizada quando a app muda de plano de fundo
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

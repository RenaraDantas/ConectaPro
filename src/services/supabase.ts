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


AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

type ConfirmacaoLoginSenha = (usuarioId: string) => void;

const ouvintesLoginSenha = new Set<ConfirmacaoLoginSenha>();

export function confirmarLoginComSenha(usuarioId: string) {
  ouvintesLoginSenha.forEach((ouvinte) => {
    ouvinte(usuarioId);
  });
}

export function ouvirLoginComSenha(
  ouvinte: ConfirmacaoLoginSenha
) {
  ouvintesLoginSenha.add(ouvinte);

  return () => {
    ouvintesLoginSenha.delete(ouvinte);
  };
}

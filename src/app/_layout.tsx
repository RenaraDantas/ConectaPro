import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { supabase } from "../services/supabase"; 
import "../i18n"; 

export default function RootLayout() {
  const [appPronta, setAppPronta] = useState(false);
  const [sessaoAtiva, setSessaoAtiva] = useState<boolean>(false);
  const [tipoUtilizador, setTipoUtilizador] = useState<"cliente" | "profissional" | "novo" | null>(null);

  const router = useRouter();
  const segments = useSegments(); 

  // 1. Verifica a sessão ao abrir a aplicação
  useEffect(() => {
    async function verificarSessaoInicial() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          setSessaoAtiva(true);
          await determinarTipoUtilizador(session.user.id);
        } else {
          setSessaoAtiva(false);
        }
      } catch (error) {
        console.error("Erro ao verificar sessão inicial:", error);
      } finally {
        setAppPronta(true);
      }
    }

    verificarSessaoInicial();

    // Escuta mudanças de login/logout em tempo real
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setSessaoAtiva(true);
        await determinarTipoUtilizador(session.user.id);
      } else {
        setSessaoAtiva(false);
        setTipoUtilizador(null);
      }
    });

    return () => subscription.unsubscribe();
  },);

  // Descobre se o UUID pertence à tabela profissionais ou usuarios
  async function determinarTipoUtilizador(userId: string) {
    const { data: prof } = await supabase
      .from("profissionais")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (prof) {
      setTipoUtilizador("profissional");
      return;
    }

    const { data: user } = await supabase
      .from("usuarios")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (user) {
      setTipoUtilizador("cliente");
      return;
    }

    setTipoUtilizador("novo");
  }

  // 2. Monitor de Redirecionamento e Segurança (Guarda de Rotas)
  useEffect(() => {
    if (!appPronta) return;

    const rotaAtual = segments.join("/");
    const estaNasAbasCliente = rotaAtual.includes("(tabs)");
    const estaNaEntrada = rotaAtual === "" || rotaAtual === "index" || rotaAtual === "landing" || rotaAtual === "login";

    // PROTEÇÃO: Se NÃO tem sessão e tenta forçar a entrada nas abas, expulsa para a landing
    if (!sessaoAtiva && estaNasAbasCliente) {
      router.replace("/landing" as any);
      return;
    }

    // AUTO-LOGIN: Se TEM sessão e está parado nos ecrãs de entrada, empurra para o ecrã correto
    if (sessaoAtiva && estaNaEntrada && tipoUtilizador) {
      if (tipoUtilizador === "profissional") {
        // CORREÇÃO DEFINITIVA: Remove totalmente os parâmetros dinâmicos!
        // Deixa a rota limpa. O ecrã de destino lê a sessão sozinho com total segurança.
        router.replace("/perfilProfissional" as any);
      } else if (tipoUtilizador === "cliente") {
        router.replace("/(tabs)/feed" as any);
      }
    }
  }, [appPronta, sessaoAtiva, tipoUtilizador, segments]);

  if (!appPronta) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#0b51c5" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="landing" />
      <Stack.Screen name="login" />
      <Stack.Screen name="novaSenha" />
      <Stack.Screen name="cadastroUser" />
      <Stack.Screen name="cadastroProf" />
      <Stack.Screen name="perfilProfissional" />
      <Stack.Screen name="editarPerfilProf" />
    </Stack>
  );
}

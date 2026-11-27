import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { supabase } from "../services/supabase";
import { PrivacyNoticeLink } from "./privacyNotice";

export function RodapePerfil({ mostrarEncerrarSessao = true }:{ mostrarEncerrarSessao?: boolean }) {
  const { t } = useTranslation();
  const saidaEmCurso = useRef(false);
  const [aEncerrar, setAEncerrar] = useState(false);
  const encerrarSessaoLabel = t("biometria.encerrar_sessao", {
    defaultValue: t("biometria.sair"),
  });

  async function encerrarSessao() {
    if (saidaEmCurso.current) return;

    saidaEmCurso.current = true;
    setAEncerrar(true);

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      router.replace("/landing");
    } catch (error) {
      console.error("Erro ao encerrar sessão:", error);
      Alert.alert(t("login.alertas.erro"), t("perfil_prof.alertas.erro_sair"));
    } finally {
      saidaEmCurso.current = false;
      setAEncerrar(false);
    }
  }

  return (
    <View style={styles.rodape}>
      {mostrarEncerrarSessao && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: aEncerrar, busy: aEncerrar }}
          disabled={aEncerrar}
          onPress={encerrarSessao}
          style={({ pressed }) => [
            styles.botaoEncerrar,
            (pressed || aEncerrar) && styles.botaoPressionado,
          ]}
        >
          <Feather name="log-out" size={17} color="#fff" />
          <Text style={styles.textoEncerrar}>{encerrarSessaoLabel}</Text>
        </Pressable>
      )}
      <PrivacyNoticeLink />
    </View>
  );
}

const styles = StyleSheet.create({
  rodape: {
    marginTop: "auto",
    paddingTop: 16,
    gap: 4,
  },
  botaoEncerrar: {
    alignSelf: "center",
    minHeight: 44,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderColor: "#bfd3e6",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "#0b51a3",
  },
  botaoPressionado: {
    backgroundColor: "#0b51a3",
  },
  textoEncerrar: {
    flexShrink: 1,
    fontSize: 15, 
    fontWeight: "600",
    color: "#fff",
  },
});
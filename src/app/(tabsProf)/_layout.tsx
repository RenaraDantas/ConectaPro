import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMensagensNaoLidas } from "../../hooks/useMensagensNaoLidas";

export default function TabsProfLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const mensagensNaoLidas = useMensagensNaoLidas("profissional");

  const estiloBarraPadrao = {
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",

    height: 60 + insets.bottom,
    paddingBottom: Math.max(insets.bottom, 10),
    paddingTop: 8,

    width: "100%" as const,
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0b51c5",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarStyle: estiloBarraPadrao,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
      }}
    >
      {/* Aba Meu Perfil */}
      <Tabs.Screen
        name="perfilProf"
        options={{
          title: t("perfil_prof.meu_perfil", {
            defaultValue: "Meu Perfil",
          }),
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="user"
              size={size}
              color={color as string}
            />
          ),
        }}
      />

      {/* Nova aba Mensagens */}
      <Tabs.Screen
        name="mensagens"
        options={{
          title: t("chat.aba_mensagens"),
          tabBarBadge: mensagensNaoLidas,
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="message-circle"
              size={size}
              color={color as string}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="editarPerfilProf"
        options={{
          title: t("chat.aba_editar"),
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="edit"
              size={size}
              color={color as string}
            />
          ),
        }}
      />


    </Tabs>
  );
}

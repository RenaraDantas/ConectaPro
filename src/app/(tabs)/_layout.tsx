import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useMensagensNaoLidas } from "../../hooks/useMensagensNaoLidas";

export default function TabsLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const mensagensNaoLidas = useMensagensNaoLidas("cliente");

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2c72a8",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#e2e8f0",
          height: 60 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
        },
      }}
    >
      <Tabs.Screen
        name="feed"
        options={{
          title: t('abas_cliente.explorar', { defaultValue: 'Explorar' }),
          tabBarIcon: ({ color, size }) => (
            <Feather name="search" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="mensagensCliente"
        options={{
          title: t("chat.aba_mensagens"),
          tabBarBadge: mensagensNaoLidas,
          tabBarIcon: ({ color, size }) => (
            <Feather name="message-circle" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="perfilUser"
        options={{
          title: t('abas_cliente.minha_conta', { defaultValue: 'Minha Conta' }),
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}

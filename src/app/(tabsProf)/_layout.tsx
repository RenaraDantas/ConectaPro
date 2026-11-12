import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useTranslation } from "react-i18next";
import { Platform } from "react-native";

export default function TabsProfLayout() {
  const { t } = useTranslation();

  const estiloBarraPadrao = {
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    height: Platform.OS === "android" ? 75 : 65,
    paddingBottom: Platform.OS === "android" ? 14 : 8,
    paddingTop: 8,
    width: "100%",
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
      <Tabs.Screen
        name="perfilProfissional"
        options={{
          title: t('perfil_prof.meu_perfil', { defaultValue: 'Meu Perfil' }),
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={color as string} />
          ),
          tabBarStyle: { ...estiloBarraPadrao, display: "flex" }
        }}
      />
    </Tabs>
  );
}
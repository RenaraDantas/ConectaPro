import { Feather } from "@expo/vector-icons";
import { Tabs, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { obterUsuarioAtual } from "../../services/chatService";
import { supabase } from "../../services/supabase";

export default function TabsProfLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [mensagensNaoLidas, setMensagensNaoLidas] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      let removerCanal: (() => void) | undefined;

      async function acompanharMensagens() {
        const { id: profissionalId } = await obterUsuarioAtual();
        if (!ativo) return;

        let ultimaConsulta = 0;

        async function atualizarContador() {
          const consulta = ++ultimaConsulta;
          const { count, error } = await supabase
            .from("mensagens")
            .select("id, conversas!inner(profissional_id)", {
              count: "exact",
              head: true,
            })
            .eq("conversas.profissional_id", profissionalId)
            .neq("remetente_id", profissionalId)
            .is("lida_em", null);

          if (error) throw error;
          if (ativo && consulta === ultimaConsulta) {
            setMensagensNaoLidas(count ?? 0);
          }
        }

        function atualizar() {
          void atualizarContador().catch((error) => {
            if (ativo) console.error("Erro ao contar mensagens por ler:", error);
          });
        }

        const filtro = {
          schema: "public",
          table: "mensagens",
          filter: `remetente_id=neq.${profissionalId}`,
        };

        const canal = supabase
          .channel(`mensagens-nao-lidas:${profissionalId}`)
          .on("postgres_changes", { ...filtro, event: "INSERT" }, atualizar)
          .on("postgres_changes", { ...filtro, event: "UPDATE" }, atualizar)
          .subscribe((estado) => {
            if (ativo && estado === "SUBSCRIBED") atualizar();
          });

        removerCanal = () => {
          void supabase.removeChannel(canal);
        };

        atualizar();
      }

      void acompanharMensagens().catch((error) => {
        if (ativo) console.error("Erro ao acompanhar novas mensagens:", error);
      });

      return () => {
        ativo = false;
        removerCanal?.();
      };
    }, [])
  );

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
          tabBarBadge:
            mensagensNaoLidas > 99 ? "99+" : mensagensNaoLidas || undefined,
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

import { useTranslation } from "react-i18next";
import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  acompanharAlteracoesMensagens,
  listarConversasComResumo,
  obterUsuarioAtual,
  type PerfilMensagens,
  type ResumoConversa,
} from "../services/chatService";

export default function ListaConversas({ perfil }: { perfil: PerfilMensagens }) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const idioma = i18n.resolvedLanguage ?? i18n.language;
  const [mensagensEmFoco, setMensagensEmFoco] = useState(false);
  const [conversas, setConversas] = useState<ResumoConversa[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(false);
  const atualizarRef = useRef<(() => Promise<void>) | null>(null);

  useFocusEffect(useCallback(() => {
    let ativo = true;
    let emCurso = false;
    let repetir = false;
    let usuarioId: string | undefined;
    let removerCanal: (() => void) | undefined;

    async function carregarConversas() {
      if (!ativo) return;
      if (emCurso) {
        repetir = true;
        return;
      }

      emCurso = true;
      try {
        usuarioId ??= (await obterUsuarioAtual()).id;
        if (!ativo) return;
        removerCanal ??= acompanharAlteracoesMensagens(
          `lista-conversas:${perfil}:${usuarioId}`,
          atualizar
        );

        const lista = await listarConversasComResumo(perfil, usuarioId);
        if (ativo) {
          setConversas(lista);
          setErro(false);
        }
      } catch (error) {
        if (ativo) {
          console.error("Erro ao carregar conversas:", error);
          setErro(true);
        }
      } finally {
        emCurso = false;
        if (ativo) {
          if (repetir) {
            repetir = false;
            atualizar();
          } else {
            setCarregando(false);
            setAtualizando(false);
          }
        }
      }
    }

    function atualizar() {
      void carregarConversas();
    }

    atualizarRef.current = carregarConversas;
    const estadoApp = AppState.addEventListener("change", (estado) => {
      if (estado === "active") atualizar();
    });
    setMensagensEmFoco(true);
    atualizar();

    return () => {
      ativo = false;
      atualizarRef.current = null;
      removerCanal?.();
      estadoApp.remove();
      setMensagensEmFoco(false);
    };
  }, [perfil]));

  function atualizar() {
    setAtualizando(true);
    void atualizarRef.current?.();
  }

  function abrirConversa(conversa: ResumoConversa) {
    router.push({
      pathname: "/chat/[id]",
      params: { id: conversa.id, tipo: "conversa" },
    });
  }

  function formatarDataMensagem(data: string): string {
    const dataMensagem = new Date(data);
    const hoje = new Date();

    if (Number.isNaN(dataMensagem.getTime())) {
      return "";
    }

    const mesmoDia =
      dataMensagem.getDate() === hoje.getDate() &&
      dataMensagem.getMonth() === hoje.getMonth() &&
      dataMensagem.getFullYear() === hoje.getFullYear();

    if (mesmoDia) {
      return dataMensagem.toLocaleTimeString(idioma, {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return dataMensagem.toLocaleDateString(idioma, {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  }

  return (
    <View style={styles.container}>
      {mensagensEmFoco && <StatusBar hidden={false} style="dark" />}

      <View
        style={[
          styles.cabecalho,
          { paddingTop: Math.max(30, insets.top + 12) },
        ]}
      >
        <Text style={styles.titulo}>{t("chat.titulo")}</Text>
        {perfil === "profissional" && (
          <Text style={styles.subtitulo}>{t("chat.subtitulo")}</Text>
        )}
      </View>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#2c72a8" />
          <Text style={styles.descricao}>
            {t("chat.carregando")}
          </Text>
        </View>
      ) : erro ? (
        <View style={styles.centro}>
          <Feather
            name="alert-circle"
            size={42}
            color="#dc2626"
          />
          <Text style={styles.descricao}>{t("chat.erro_carregar")}</Text>
          <TouchableOpacity onPress={atualizar}>
            <Text style={styles.tentarNovamente}>
              {t("chat.tentar_novamente")}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={conversas}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={atualizar}
            />
          }
          contentContainerStyle={
            conversas.length === 0
              ? styles.listaVazia
              : styles.lista
          }
          ListEmptyComponent={
            <View style={styles.centro}>
              <Feather
                name="message-circle"
                size={48}
                color="#2c72a8"
              />
              <Text style={styles.textoVazio}>
                {t("chat.sem_conversas")}
              </Text>
              <Text style={styles.descricao}>
                {t(perfil === "cliente" ? "chat.descricao_vazia_cliente" : "chat.descricao_vazia")}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.conversa}
              onPress={() => abrirConversa(item)}
              accessibilityRole="button"
            >
              <View style={styles.avatar}>
                <Feather
                  name="user"
                  size={24}
                  color="#2c72a8"
                />
                {item.fotoContacto && (
                  <Image source={{ uri: item.fotoContacto }} style={styles.fotoContacto} />
                )}
              </View>

              <View style={styles.informacoes}>
                <View style={styles.linhaNome}>
                  <Text
                    style={[
                      styles.nome,
                      item.naoLidas > 0 && styles.textoNaoLido,
                    ]}
                    numberOfLines={1}
                  >
                    {item.nomeContacto}
                  </Text>

                  <Text style={styles.dataMensagem}>
                    {formatarDataMensagem(item.dataUltimaMensagem)}
                  </Text>
                </View>

                <View style={styles.linhaMensagem}>
                  <Text
                    style={[
                      styles.ultimaMensagem,
                      { flex: 1 },
                      item.naoLidas > 0 && styles.textoNaoLido,
                    ]}
                    numberOfLines={1}
                  >
                    {item.ultimaMensagem?.tipo === "imagem"
                      ? `📷 ${t("chat.fotografia")}`
                      : item.ultimaMensagem?.conteudo ?? t("chat.sem_mensagens")}
                  </Text>

                  {item.naoLidas > 0 && (
                    <View style={styles.bolinhaNaoLidas}>
                      <Text style={styles.numeroNaoLidas}>
                        {item.naoLidas > 99 ? "99+" : item.naoLidas}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <Feather
                name="chevron-right"
                size={20}
                color="#94a3b8"
              />
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  cabecalho: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  titulo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1e293b",
  },
  subtitulo: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 5,
  },
  lista: {
    paddingVertical: 8,
  },
  listaVazia: {
    flexGrow: 1,
  },
  centro: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  descricao: {
    fontSize: 15,
    color: "#64748b",
    textAlign: "center",
    marginTop: 12,
    lineHeight: 22,
  },
  textoVazio: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1e293b",
    marginTop: 16,
  },
  conversa: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#dbeafe",
    justifyContent: "center",
    alignItems: "center",
  },
  fotoContacto: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  informacoes: {
    flex: 1,
  },

  linhaNome: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  dataMensagem: {
    fontSize: 12,
    color: "#94a3b8",
  },
  nome: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
  },
  ultimaMensagem: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 5,
  },

  linhaMensagem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  textoNaoLido: {
    fontWeight: "bold",
    color: "#1e293b",
  },

  bolinhaNaoLidas: {
    backgroundColor: "#2c72a8",
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  numeroNaoLidas: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
  },

  tentarNovamente: {
    fontSize: 15,
    color: "#2c72a8",
    fontWeight: "bold",
    marginTop: 16,
  },
});

import { useTranslation } from "react-i18next";

import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import VisualizadorImagem from "../../components/visualizadorImagem";

import {
  Conversa,
  Mensagem,
  enviarImagemChat,
  enviarMensagem,
  iniciarConversa,
  marcarMensagensLidas,
  obterConversa,
  obterMensagens,
  obterNomeCliente,
  obterNomeProfissional,
  obterUrlImagemChat,
  obterUsuarioAtual,
  subscreverMensagens,
} from "../../services/chatService";
import ImagemMensagem from "../../components/imagemMensagem";

export default function ChatScreen() {
  const { t, i18n } = useTranslation();
  const { id, tipo } = useLocalSearchParams<{
    id: string;
    tipo?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [nomeContacto, setNomeContacto] = useState("");
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const [imagemSelecionada, setImagemSelecionada] = useState<string | null>(null);
  const [imagensVisualizador, setImagensVisualizador] = useState<string[]>([]);
  const [preparandoGaleria, setPreparandoGaleria] = useState(false);

  const [tecladoAberto, setTecladoAberto] = useState(false);
  const [conversa, setConversa] = useState<Conversa | null>(null);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [usuarioId, setUsuarioId] = useState("");
  const [texto, setTexto] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const listaRef = useRef<FlatList<Mensagem>>(null);

  useFocusEffect(useCallback(() => {
    let ativo = true;
    let conversaId: string | undefined;
    let cancelarSubscricao: (() => void) | undefined;

    async function atualizarAoRetomar(idConversa: string) {
      const recentes = await obterMensagens(idConversa);
      if (!ativo || AppState.currentState !== "active") return;

      setMensagens((anteriores) => {
        const porId = new Map(anteriores.map((mensagem) => [mensagem.id, mensagem]));
        for (const mensagem of recentes) porId.set(mensagem.id, mensagem);
        return [...porId.values()].sort((a, b) => Date.parse(a.criado_em) - Date.parse(b.criado_em));
      });

      await marcarMensagensLidas(idConversa);
    }

    const estadoApp = AppState.addEventListener("change", (estado) => {
      if (estado === "active" && conversaId) {
        void atualizarAoRetomar(conversaId).catch(console.error);
      }
    });

    async function carregarChat() {
      try {
        if (!id) {
          throw new Error("Profissional não identificado.");
        }

        const usuario = await obterUsuarioAtual();
        const conversaAtual =
          tipo === "conversa" || tipo === "profissional"
            ? await obterConversa(id)
            : await iniciarConversa(id);
        const mensagensAtuais = await obterMensagens(conversaAtual.id);

        const nome =
          conversaAtual.profissional_id === usuario.id
            ? await obterNomeCliente(conversaAtual.cliente_id)
            : await obterNomeProfissional(conversaAtual.profissional_id);

        if (!ativo) return;

        conversaId = conversaAtual.id;
        setUsuarioId(usuario.id);
        setConversa(conversaAtual);
        setMensagens(mensagensAtuais);
        setNomeContacto(nome);

        cancelarSubscricao = subscreverMensagens(
          conversaAtual.id,
          (novaMensagem) => {
            if (!ativo) return;

            setMensagens((anteriores) => {
              if (
                anteriores.some(
                  (mensagem) => mensagem.id === novaMensagem.id
                )
              ) {
                return anteriores;
              }

              return [...anteriores, novaMensagem];
            });

            if (novaMensagem.remetente_id !== usuario.id && AppState.currentState === "active") {
              void marcarMensagensLidas(conversaAtual.id).catch(
                console.error
              );
            }
          }
        );

        if (AppState.currentState === "active") {
          await marcarMensagensLidas(conversaAtual.id);
        }
      } catch (erro) {
        if (!ativo) return;

        console.error("Erro ao abrir conversa:", erro);
        Alert.alert(i18n.t("login.alertas.erro"), i18n.t("chat.erro_abrir"));
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregarChat();

    return () => {
      ativo = false;
      estadoApp.remove();
      cancelarSubscricao?.();
    };
  }, [id, tipo, i18n]));

  async function enviar() {
    const conteudo = texto.trim();

    if (!conteudo || !conversa || enviando) return;

    try {
      setEnviando(true);

      const mensagem = await enviarMensagem(conversa.id, conteudo);

      setMensagens((anteriores) => {
        if (anteriores.some((item) => item.id === mensagem.id)) {
          return anteriores;
        }

        return [...anteriores, mensagem];
      });

      setTexto("");
    } catch (erro) {
      console.error("Erro ao enviar mensagem:", erro);
      Alert.alert(t("login.alertas.erro"), t("chat.erro_enviar"));
    } finally {
      setEnviando(false);
    }
  }


  async function selecionarEEnviarImagem() {
    if (!conversa || enviandoImagem || enviando) return;

    try {
      const permissao =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissao.granted) {
        Alert.alert(
          t("login.alertas.atencao"),
          t("chat.acesso_fotos")
        );
        return;
      }

      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.8,
        allowsMultipleSelection: false,
      });

      if (resultado.canceled || !resultado.assets.length) {
        return;
      }

      const imagem = resultado.assets[0];

      const extensao = imagem.fileName
  ?.split(".")
  .pop()
  ?.toLowerCase();

const mimeType =
  imagem.mimeType === "image/jpg"
    ? "image/jpeg"
    : imagem.mimeType ||
      (extensao === "jpg" || extensao === "jpeg"
        ? "image/jpeg"
        : extensao === "png"
          ? "image/png"
          : extensao === "webp"
            ? "image/webp"
            : undefined);

      if (
        mimeType !== "image/jpeg" &&
        mimeType !== "image/png" &&
        mimeType !== "image/webp"
      ) {
        Alert.alert(
          t("login.alertas.atencao"),
          t("chat.formato")
        );
        return;
      }

      if (imagem.fileSize && imagem.fileSize > 5 * 1024 * 1024) {
        Alert.alert(
          t("login.alertas.atencao"),
          t("chat.tamanho")
        );
        return;
      }

      setEnviandoImagem(true);

      const mensagem = await enviarImagemChat(
        conversa.id,
        imagem.uri,
        mimeType
      );

      setMensagens((anteriores) => {
        if (anteriores.some((item) => item.id === mensagem.id)) {
          return anteriores;
        }

        return [...anteriores, mensagem];
      });
    } catch (erro) {
      console.error("Erro ao enviar fotografia:", erro);
      Alert.alert(t("login.alertas.erro"), t("chat.erro_enviar_foto"));
    } finally {
      setEnviandoImagem(false);
    }
  }


async function abrirGaleriaChat(imagemPath: string) {
  if (preparandoGaleria) return;

  try {
    setPreparandoGaleria(true);

    const caminhos = mensagens
      .filter(
        (mensagem) =>
          mensagem.tipo === "imagem" &&
          Boolean(mensagem.imagem_path)
      )
      .map((mensagem) => mensagem.imagem_path as string);

    const resultados = await Promise.allSettled(
      caminhos.map((caminho) => obterUrlImagemChat(caminho))
    );

    const imagensDisponiveis = resultados.flatMap((resultado, indice) =>
      resultado.status === "fulfilled"
        ? [{ caminho: caminhos[indice], url: resultado.value }]
        : []
    );

    const selecionada = imagensDisponiveis.find(
      (imagem) => imagem.caminho === imagemPath
    );

    if (!selecionada) {
      throw new Error("Não foi possível abrir esta fotografia.");
    }

    setImagensVisualizador(
      imagensDisponiveis.map((imagem) => imagem.url)
    );
    setImagemSelecionada(selecionada.url);
  } catch (erro) {
    console.error("Erro ao abrir fotografia:", erro);
    Alert.alert(t("login.alertas.erro"), t("chat.erro_abrir_foto"));
  } finally {
    setPreparandoGaleria(false);
  }
}


  function renderizarMensagem({ item }: { item: Mensagem }) {
    const minhaMensagem = item.remetente_id === usuarioId;

    return (
      <View
        style={[
          styles.balao,
          minhaMensagem ? styles.balaoMeu : styles.balaoRecebido,
        ]}
      >
        {item.tipo === "imagem" && item.imagem_path ? (
          <ImagemMensagem
  imagemPath={item.imagem_path}
  aoPressionar={abrirGaleriaChat}
/>
        ) : (
          <Text
            style={[
              styles.textoMensagem,
              minhaMensagem && styles.textoMensagemMinha,
            ]}
          >
            {item.conteudo}
          </Text>
        )}

        <Text
          style={[
            styles.hora,
            minhaMensagem && styles.horaMinha,
          ]}
        >
          {new Date(item.criado_em).toLocaleTimeString(i18n.resolvedLanguage ?? i18n.language, {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
    );
  }


  useEffect(() => {
    const mostrar = Keyboard.addListener(
      "keyboardDidShow",
      () => setTecladoAberto(true)
    );

    const esconder = Keyboard.addListener(
      "keyboardDidHide",
      () => setTecladoAberto(false)
    );

    return () => {
      mostrar.remove();
      esconder.remove();
    };
  }, []);


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <View
        style={[styles.cabecalho, { paddingTop: Math.max(insets.top, 12) },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()}>
          <Feather name="arrow-left" size={25} color="#ffffff" />
        </TouchableOpacity>

        <View style={styles.avatarCabecalho}>
          <Feather name="user" size={20} color="#2c72a8" />
        </View>

        <View style={styles.dadosContacto}>
          <Text style={styles.titulo} numberOfLines={1}>
            {nomeContacto || t("chat.conversa")}
          </Text>
          <Text style={styles.subtituloContacto}>
            {t("chat.aba_mensagens")}
          </Text>
        </View>
      </View>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color="#2c72a8" />
          <Text style={styles.carregandoTexto}>
            {t("chat.carregando_conversa")}
          </Text>
        </View>
      ) : !conversa ? (
        <View style={styles.centro}>
          <Text>{t("chat.erro_abrir")}</Text>
        </View>
      ) : (
        <>
          <FlatList
            ref={listaRef}
            data={mensagens}
            keyExtractor={(item) => item.id}
            renderItem={renderizarMensagem}
            contentContainerStyle={styles.lista}
            onContentSizeChange={() =>
              listaRef.current?.scrollToEnd({ animated: true })
            }
            ListEmptyComponent={
              <View style={styles.centro}>
                <Text style={styles.semMensagens}>
                  {t("chat.sem_mensagens")}
                  {"\n"}
                  {t("chat.primeira_mensagem")}
                </Text>
              </View>
            }
          />

          <View
            style={[
              styles.areaEnvio,
              {
                paddingBottom: tecladoAberto
                  ? 8
                  : Math.max(insets.bottom, 12),
              },
            ]}
          >
            <TouchableOpacity
              style={styles.botaoImagem}
              onPress={selecionarEEnviarImagem}
              disabled={enviandoImagem || enviando}
            >
              {enviandoImagem ? (
                <ActivityIndicator size="small" color="#2c72a8" />
              ) : (
                <Feather name="image" size={24} color="#2c72a8" />
              )}
            </TouchableOpacity>
            <TextInput
              style={styles.campo}
              placeholder={t("chat.escreva")}
              placeholderTextColor="#94a3b8"
              value={texto}
              onChangeText={setTexto}
              multiline
              maxLength={5000}
            />

            <TouchableOpacity
              style={[
                styles.botaoEnviar,
                (!texto.trim() || enviando) && styles.botaoDesativado,
              ]}
              onPress={enviar}
              disabled={!texto.trim() || enviando}
            >
              {enviando ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Feather name="send" size={20} color="#ffffff" />
              )}
            </TouchableOpacity>
          </View>
        </>
      )}
    <VisualizadorImagem
        visivel={imagemSelecionada !== null}
        imagemUrl={imagemSelecionada}
        imagens={imagensVisualizador}
        aoFechar={() => {
          setImagemSelecionada(null);
          setImagensVisualizador([]);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  cabecalho: {
    backgroundColor: "#2c72a8",
    paddingHorizontal: 20,
    paddingBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },

  avatarCabecalho: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
  },

  dadosContacto: {
    flex: 1,
    justifyContent: "center",
  },

  subtituloContacto: {
    fontSize: 12,
    color: "#dbeafe",
    marginTop: 2,
  },

  titulo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#ffffff",
  },
  centro: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  carregandoTexto: {
    marginTop: 12,
    color: "#64748b",
  },
  lista: {
    padding: 16,
    flexGrow: 1,
  },
  balao: {
    maxWidth: "80%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    marginBottom: 10,
  },
  balaoMeu: {
    alignSelf: "flex-end",
    backgroundColor: "#2c72a8",
    borderBottomRightRadius: 4,
  },
  balaoRecebido: {
    alignSelf: "flex-start",
    backgroundColor: "#e2e8f0",
    borderBottomLeftRadius: 4,
  },
  textoMensagem: {
    fontSize: 15,
    lineHeight: 21,
    color: "#1e293b",
  },
  textoMensagemMinha: {
    color: "#ffffff",
  },
  hora: {
    fontSize: 10,
    color: "#64748b",
    textAlign: "right",
    marginTop: 5,
  },
  horaMinha: {
    color: "#dbeafe",
  },
  semMensagens: {
    textAlign: "center",
    color: "#64748b",
    fontSize: 15,
    lineHeight: 24,
  },
  areaEnvio: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 12,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    gap: 10,
  },
  campo: {
    flex: 1,
    minHeight: 44,
    maxHeight: 110,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: "#1e293b",
    backgroundColor: "#f8fafc",
    fontSize: 15,
  },
  botaoEnviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#2c72a8",
    alignItems: "center",
    justifyContent: "center",
  },
  botaoDesativado: {
    opacity: 0.5,
  },

  botaoImagem: {
    width: 36,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

});

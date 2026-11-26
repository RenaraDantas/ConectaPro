import { Feather, Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect, useLocalSearchParams, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PrivacyNoticeLink } from "../components/privacyNotice";
import VisualizadorImagem from "../components/visualizadorImagem";
import { supabase } from "../services/supabase";
import { traduzirArea } from "../utils/areasAtuacao";

const { width } = Dimensions.get("window");

interface ImagemGaleria {
  id: string;
  imagem_url: string;
}
interface Avaliacao {
  id: string;
  nota: number;
  comentario: string;
  criado_em: string;
  usuarios: {
    nome: string;
    avatar_url?: string;
  };
}

export default function PerfilProfissional() {
  const insets = useSafeAreaInsets();

  const { t } = useTranslation();
  const { idUsuario } = useLocalSearchParams();

  const segments = useSegments();
  const naAbaMeuPerfil = segments[0] === "(tabsProf)";
  const saidaEmCurso = useRef(false);

  async function sairDaConta() {
    if (saidaEmCurso.current) return;
    saidaEmCurso.current = true;

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      router.replace("/landing");
    } catch (error) {
      console.error("Erro ao sair da conta:", error);
      Alert.alert(t("login.alertas.erro"), t("perfil_prof.alertas.erro_sair"));
    } finally {
      saidaEmCurso.current = false;
    }
  }

  const [idLogado, setIdLogado] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  const [activeTab, setActiveTab] = useState<"sobre" | "contatos" | "galeria" | "avaliacoes">("sobre");
  const [loadingDados, setLoadingDados] = useState(true);
  const [loadingGaleria, setLoadingGaleria] = useState(false);
  const [imagensGaleria, setImagensGaleria] = useState<ImagemGaleria[]>([]);
  const [imagemAmpliada, setImagemAmpliada] = useState<string | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [loadingAvaliacoes, setLoadingAvaliacoes] = useState(false);
  const [mediaNota, setMediaNota] = useState<number>(0);
  const [modalAvaliarVisivel, setModalAvaliarVisivel] = useState(false);
  const [notaSelecionada, setNotaSelecionada] = useState<number>(5);
  const [novoComentario, setNovoComentario] = useState("");
  const [enviandoAvaliacao, setEnviandoAvaliacao] = useState(false);
  const contentScrollRef = useRef<any>(null);

  type AbasPerfil = "sobre" | "contatos" | "galeria" | "avaliacoes";

  const [posicoesY, setPosicoesY] = useState<Record<string, number>>({
    sobre: 0,
    contatos: 0,
    galeria: 0,
    avaliacoes: 0,
  });

  const [perfil, setPerfil] = useState({
    nome: "",
    nomeEmpresa: "",
    telefone: "",
    email: "",
    endereco: "",
    cidade: "",
    idiomas: "",
    areaDeAtuacao: "",
    tipoAtendimento: "",
    sobreMim: "",
    logoUrl: "",
    siteUrl: "",
    redesSociais: "",
  });

  useFocusEffect(
    useCallback(() => {
      async function carregarDadosPerfil() {
        try {
          setLoadingDados(true);

          const { data: sessionData } = await supabase.auth.getSession();
          const usuarioSessaoAtual = sessionData?.session?.user?.id;

          if (usuarioSessaoAtual) {
            setIdLogado(usuarioSessaoAtual);
          }

          const idParam = idUsuario;
          const uuidLogado = (!idParam || typeof idParam === 'object' || idParam === "atualizar")
            ? usuarioSessaoAtual
            : String(idParam);

          if (!uuidLogado) return;

          if (usuarioSessaoAtual === uuidLogado) {
            setIsOwner(true);
          } else {
            setIsOwner(false);
          }

          const { data, error } = await supabase
            .from("profissionais")
            .select("*")
            .eq("id", uuidLogado)
            .maybeSingle();

          if (error) throw error;

          if (data) {
            setPerfil({
              nome: data.nome || "",
              nomeEmpresa: data.nome_empresa || "",
              areaDeAtuacao: data.area_atuacao || "",
              endereco: data.endereco || "",
              cidade: data.cidade || "",
              sobreMim: data.sobre_mim || "",
              tipoAtendimento: data.tipo_atendimento || "domicilio",
              logoUrl: data.logo_url || "",
              telefone: data.telefone || "",
              email: data.email || "",
              idiomas: data.idiomas || "",
              siteUrl: data.site_url || "",
              redesSociais: data.redes_sociais || "",
            });
          }
        } catch (err: any) {
          console.error("Erro ao atualizar visualização do perfil:", err.message);
        } finally {
          setLoadingDados(false);
        }
      }

      async function carregarGaleriaFoco() {
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          const usuarioSessaoAtual = sessionData?.session?.user?.id;

          const idParam = idUsuario;
          const uuidLogado = (!idParam || typeof idParam === 'object' || idParam === "atualizar")
            ? usuarioSessaoAtual
            : String(idParam);

          if (!uuidLogado) return;

          setLoadingGaleria(true);

          const { data, error } = await supabase
            .from("profissional_galeria")
            .select("id, imagem_url")
            .eq("profissional_id", uuidLogado);

          if (error) throw error;

          console.log("Fotos encontradas na galeria:", data);

          setImagensGaleria(data || []);
        } catch (error: any) {
          console.error("Erro ao recarregar fotos na aba:", error.message);
        } finally {
          setLoadingGaleria(false);
        }
      }

      carregarDadosPerfil();
      carregarGaleriaFoco();
    }, [idUsuario])
  );

  async function carregarAvaliacoes() {
    try {
      setLoadingAvaliacoes(true);

      const { data: sessionData } = await supabase.auth.getSession();
      const usuarioSessaoAtual = sessionData?.session?.user?.id;

      const idParam = idUsuario;
      const targetId = (!idParam || typeof idParam === 'object' || idParam === "atualizar")
        ? usuarioSessaoAtual
        : String(idParam);

      if (!targetId) return;

      const { data, error } = await supabase
        .from("profissional_avaliacoes")
        .select(`
          id,
          nota,
          comentario,
          criado_em,
          usuarios!cliente_id (
            nome,
            avatar_url
          )
        `)
        .eq("profissional_id", targetId)
        .order("criado_em", { ascending: false });

      if (error) throw error;

      const listaFormatada = (data as any || []).map((item: any) => ({
        ...item,
        nota: Number(item.nota),
      }));

      setAvaliacoes(listaFormatada);

      if (listaFormatada.length > 0) {
        const soma = listaFormatada.reduce((acc: number, item: any) => acc + item.nota, 0);
        const calculoMedia = soma / listaFormatada.length;
        setMediaNota(Number(calculoMedia.toFixed(1)));
      } else {
        setMediaNota(0);
      }
    } catch (err: any) {
      console.error("Erro ao carregar avaliações:", err.message);
    } finally {
      setLoadingAvaliacoes(false);
    }
  }

  useEffect(() => {
    carregarAvaliacoes();
  }, [idUsuario]);

  async function handleEnviarAvaliacao() {
    try {
      setEnviandoAvaliacao(true);
      const { data: sessionData } = await supabase.auth.getSession();
      const clienteId = sessionData?.session?.user?.id;

      if (!clienteId) {
        return Alert.alert(t("login.alertas.atencao"), t("perfil_prof.alertas.cliente_para_avaliar"));
      }

      const targetId = idUsuario || clienteId;
      if (clienteId === targetId) {
        return Alert.alert(t("login.alertas.atencao"), t("perfil_prof.alertas.avaliar_proprio"));
      }

      const { error } = await supabase
        .from("profissional_avaliacoes")
        .insert([
          {
            profissional_id: targetId,
            cliente_id: clienteId,
            nota: notaSelecionada,
            comentario: novoComentario.trim(),
          }
        ]);

      if (error) throw error;

      Alert.alert(
        t('perfil_prof.alertas.sucesso_titulo'),
        t('perfil_prof.alertas.obrigado_avaliacao'));
      setModalAvaliarVisivel(false);
      setNovoComentario("");
      setNotaSelecionada(5);
      carregarAvaliacoes();
    } catch (err: any) {
      Alert.alert(t('perfil_prof.alertas.erro_avaliar'),
        t('perfil_prof.alertas.tente_novamente'));
    } finally {
      setEnviandoAvaliacao(false);
    }
  }

  function rolarParaSecao(secao: AbasPerfil) {
    setActiveTab(secao);
    const destinoY = posicoesY[secao] || 0;

    contentScrollRef.current?.scrollTo({
      y: destinoY,
      animated: true,
    });
  }

  function salvarPosicaoY(secao: string, y: number) {
    setPosicoesY((prev: Record<string, number>) => ({ ...prev, [secao]: y }));
  }

  if (loadingDados) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <ActivityIndicator size="large" color="#0b51c5" />
        <Text style={{ marginTop: 10, color: "#64748b" }}>{t('perfil_prof.carregando_perfil')}</Text>
      </View>
    );
  }

  async function handleAbrirWebsite(url: string) {
    if (!url) return;

    try {

      let urlFormatada = url.trim();
      if (!/^https?:\/\//i.test(urlFormatada)) {
        urlFormatada = `https://${urlFormatada}`;
      }

      const podeAbrir = await Linking.canOpenURL(urlFormatada);
      if (podeAbrir) {
        await Linking.openURL(urlFormatada);
      } else {
        Alert.alert(t('perfil_prof.alertas.erro_titulo'),
          t('perfil_prof.alertas.impossivel_abrir_link'));
      }
    } catch (error) {
      console.error(t('perfil_prof.alertas.erro_titulo'),
        t('perfil_prof.alertas.link_invalido'));
    }
  }

  function abrirChat() {
    if (!idLogado) {
      Alert.alert(
        t("login.alertas.atencao"),
        t("perfil_prof.alertas.entrar_para_mensagem")
      );
      return;
    }

    if (typeof idUsuario !== "string" || !idUsuario) {
      Alert.alert(
        t("login.alertas.erro"),
        t("perfil_prof.alertas.profissional_nao_identificado")
      );
      return;
    }

    if (idLogado === idUsuario) {
      Alert.alert(
        t("login.alertas.atencao"),
        t("perfil_prof.alertas.mensagem_propria")
      );
      return;
    }

    router.push({
      pathname: "/chat/[id]",
      params: { id: idUsuario },
    });
  }

  const ehMeuPerfil = !idUsuario || idUsuario === idLogado;

  const idiomasExibidos = perfil.idiomas
  .split(",")
  .map((idioma) => idioma.trim())
  .filter(Boolean)
  .map((idioma) => {
    const codigo = idioma.toLowerCase();

    return t(`feed.idiomas.${codigo}`, {
      defaultValue: codigo === "de" ? "Deutsch" : idioma,
    });
  })
  .join(", ");

  return (
    <>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={{ flex: 1 }}>
        <View style={styles.mainContainer}>

          <View style={styles.fixedHeader}>

            <View style={styles.coverContainer}>
              {naAbaMeuPerfil && isOwner ? (
                <Pressable
                  style={styles.backButton}
                  accessibilityRole="button"
                  accessibilityLabel={t("biometria.sair")}
                  onPress={sairDaConta}
                >
                  <Feather name="arrow-left" size={24} color="#fff" />
                </Pressable>
              ) : router.canGoBack() ? (
                <Pressable
                  style={styles.backButton}
                  accessibilityRole="button"
                  accessibilityLabel={t("comum.voltar", { defaultValue: "Voltar" })}
                  onPress={() => router.back()}
                >
                  <Feather name="arrow-left" size={24} color="#fff" />
                </Pressable>
              ) : null}

              <View style={styles.coverNameWrapper}>
                <Text style={styles.profNameCover} numberOfLines={2}>
                  {perfil.nomeEmpresa || perfil.nome}
                </Text>
              </View>
            </View>

            <View style={styles.headerInfoHorizontal}>
              <View style={styles.profileHeaderContainer}>
                <Image
                  source={{ uri: perfil.logoUrl || "https://unsplash.com" }}
                  style={styles.avatarImage}
                />
              </View>

              <View style={styles.infoRightCol}>
                <Text style={styles.profArea}>
                  {traduzirArea(perfil.areaDeAtuacao)}
                </Text>

                <View style={styles.ratingRow}>
                  <View style={styles.stars}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Ionicons
                        key={s}
                        name={s <= Math.round(mediaNota) ? "star" : "star-outline"}
                        size={15}
                        color="#eab308"
                      />
                    ))}
                  </View>

                  <Text style={styles.ratingCount}>
                    {mediaNota > 0 ? `${mediaNota}` : t('perfil_prof.sem_avaliacoes')}
                  </Text>
                </View>

                <View style={styles.locationRow}>
                  <Feather name="map-pin" size={13} color="#64748b" style={styles.locationIcon} />
                  <View style={styles.locationTextContainer}>
                    <Text style={styles.locationText} numberOfLines={1}>
                      {perfil.cidade || perfil.endereco || t("perfil_prof.localizacao_vazia")}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.tabsWrapper}>
              <View style={styles.tabsContainerFixed}>
                {(() => {

                  const titulosAbas = {
                    sobre: t('perfil_prof.abas.sobre'),
                    contatos: t('perfil_prof.abas.contatos'),
                    galeria: t('perfil_prof.abas.galeria'),
                    avaliacoes: t('perfil_prof.abas.avaliacoes'),
                  };

                  return (["sobre", "contatos", "galeria", "avaliacoes"] as const).map((tab) => {
                    return (
                      <Pressable
                        key={tab}
                        style={[styles.tab, activeTab === tab && styles.activeTab]}
                        onPress={() => rolarParaSecao(tab)}
                      >
                        <Text
                          style={[styles.tabText, activeTab === tab && styles.activeTabText]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                        >
                          {titulosAbas[tab]}
                        </Text>
                      </Pressable>
                    );
                  });
                })()}
              </View>
            </View>
          </View>

          <ScrollView
            ref={contentScrollRef}
            style={styles.scrollContainer}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: Math.max(insets.bottom, 16) + 24,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.sectionBlock} onLayout={(e: LayoutChangeEvent) => salvarPosicaoY("sobre", e.nativeEvent.layout.y)}>
              <Text style={[styles.contentText, { marginTop: 16 }]}>
                {perfil.sobreMim || t("perfil_prof.descricao_vazia")}
              </Text>
              <Text style={[styles.contentText, { marginTop: 12, color: "#64748b", fontWeight: "500" }]}>
                • {t('perfil_prof.tipo_atendimento')}: {
                  perfil.tipoAtendimento === "domicilio" ? t('perfil_prof.domicilio') :
                    perfil.tipoAtendimento === "estabelecimento" ? t('perfil_prof.estabelecimento') :
                      t('perfil_prof.ambos')}
              </Text>
            </View>

            <View style={styles.sectionBlock} onLayout={(e: LayoutChangeEvent) => salvarPosicaoY("contatos", e.nativeEvent.layout.y)}>
              <Text style={styles.sectionTitle}>{t('perfil_prof.info_contato')}</Text>
              <View style={styles.infoDetailsGrid}>
                <View style={styles.infoDetailRow}>
                  <Feather name="map-pin" size={16} color="#0b51c5" style={styles.infoDetailIcon} />
                  <Text style={styles.infoDetailText}>{t('perfil_prof.endereco')}: <Text style={{ fontWeight: "500" }}>{perfil.endereco}</Text></Text>
                </View>

                <View style={styles.infoDetailRow}>
                  <Feather name="phone" size={16} color="#0b51c5" style={styles.infoDetailIcon} />
                  <Text style={styles.infoDetailText}>{t('perfil_prof.telefone')}: <Text style={{ fontWeight: "500" }}>{perfil.telefone || t("perfil_prof.campo_vazio")}</Text></Text>
                </View>

                <View style={styles.infoDetailRow}>
                  <Feather name="mail" size={16} color="#0b51c5" style={styles.infoDetailIcon} />
                  <Text style={styles.infoDetailText}>{t('perfil_prof.email')}: <Text style={{ fontWeight: "500" }}>{perfil.email || t("perfil_prof.campo_vazio")}</Text></Text>
                </View>

                <View style={styles.infoDetailRow}>
                  <Feather name="globe" size={16} color="#0b51c5" style={styles.infoDetailIcon} />
                  <Text style={styles.infoDetailText}>{t('perfil_prof.idiomas')}: <Text style={{ fontWeight: "500" }}>{idiomasExibidos || t("perfil_prof.campo_vazio")}</Text></Text>
                </View>

                <View style={styles.infoDetailRow}>
                  <Feather name="link" size={16} color="#0b51c5" style={styles.infoDetailIcon} />
                  <Text style={styles.infoDetailText}>{t('perfil_prof.website')}: </Text>

                  {perfil.siteUrl ? (
                    <Pressable onPress={() => handleAbrirWebsite(perfil.siteUrl)} style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.infoDetailText,
                          { color: "#0b51c5", fontWeight: "600", textDecorationLine: "underline" }
                        ]}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                      >
                        {perfil.siteUrl}
                      </Text>
                    </Pressable>
                  ) : (
                    <Text style={styles.infoDetailText}>{t('perfil_prof.nao_informado')}</Text>
                  )}
                </View>

                <View style={styles.infoDetailRow}>
                  <Feather name="instagram" size={16} color="#0b51c5" style={styles.infoDetailIcon} />
                  <Text style={styles.infoDetailText}>{t('perfil_prof.redes_sociais')}: </Text>
                  <Text
                    style={[styles.infoDetailText, { flex: 1, fontWeight: "500" }]}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {perfil.redesSociais || t('perfil_prof.nao_informado')}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionBlock} onLayout={(e: LayoutChangeEvent) => salvarPosicaoY("galeria", e.nativeEvent.layout.y)}>
              <Text style={styles.sectionTitle}>{t('perfil_prof.galeria_titulo')}</Text>
              {loadingGaleria ? (
                <ActivityIndicator size="small" color="#0b51c5" />
              ) : imagensGaleria.length === 0 ? (
                <Text style={styles.emptyText}>{t('perfil_prof.galeria_vazia')}</Text>
              ) : (
                <View style={styles.galeriaContainer}>
                  {imagensGaleria.map((img: ImagemGaleria) => (
                    <Pressable
                      key={img.id}
                      onPress={() => setImagemAmpliada(img.imagem_url)}
                      accessibilityLabel={t("chat.ampliar_foto")}
                    >
                      <Image
                        source={{ uri: img.imagem_url }}
                        style={styles.galeriaItem}
                        resizeMode="cover"
                      />
                    </Pressable>
                  ))}
                </View>
              )}
            </View>

            <View style={[styles.sectionBlock, { paddingBottom: 120 }]} onLayout={(e: LayoutChangeEvent) => salvarPosicaoY("avaliacoes", e.nativeEvent.layout.y)}>
              <View style={styles.avaliacoesHeaderRow}>
                <Text style={styles.sectionTitle}>{t('perfil_prof.avaliacoes_titulo')}</Text>

                {!ehMeuPerfil && (
                  <Pressable style={styles.btnAbrirAvaliar} onPress={() => setModalAvaliarVisivel(true)}>
                    <Feather name="star" size={14} color="#fff" style={{ marginRight: 4 }} />
                    <Text style={styles.btnAbrirAvaliarText}>{t('perfil_prof.avaliar_btn')}</Text>
                  </Pressable>
                )}
              </View>

              {loadingAvaliacoes ? (
                <ActivityIndicator size="small" color="#0b51c5" style={{ marginTop: 10 }} />
              ) : avaliacoes.length === 0 ? (
                <Text style={styles.emptyText}>{t('perfil_prof.avaliacoes_vazias')}</Text>
              ) : (
                <View style={{ gap: 12, marginTop: 8 }}>
                  {avaliacoes.map((item: Avaliacao) => (
                    <View key={item.id} style={styles.evaluationCard}>
                      <View style={styles.evaluatorHeader}>
                        <View style={styles.evaluatorAvatar}>
                          {(item.usuarios as any)?.avatar_url ? (
                            <Image
                              source={{ uri: (item.usuarios as any).avatar_url }}
                              style={styles.evaluatorAvatarImage}
                            />
                          ) : (
                            <Feather name="user" size={16} color="#64748b" />
                          )}
                        </View>
                        <View style={{ marginLeft: 12, flex: 1 }}>
                          <Text style={styles.evaluatorName}>{(item.usuarios as any)?.nome || t('perfil_prof.cliente_fallback')}</Text>

                          <View style={[styles.stars, { marginBottom: 4, marginTop: 2 }]}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Ionicons
                                key={star}
                                name={star <= item.nota ? "star" : "star-outline"}
                                size={12}
                                color="#eab308"
                                style={{ marginRight: 1 }}
                              />
                            ))}
                          </View>
                        </View>
                      </View>

                      {item.comentario ? (
                        <Text style={{ fontSize: 14, color: "#334155", marginTop: 8 }}>
                          {item.comentario}
                        </Text>
                      ) : null}
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Botão para iniciar conversa com o profissional */}
            {!isOwner && idLogado && (
              <TouchableOpacity
                style={styles.botaoMensagem}
                onPress={abrirChat}
                activeOpacity={0.8}
              >
                <Feather
                  name="message-circle"
                  size={20}
                  color="#fff"
                  style={{ marginRight: 10 }}
                />

                <Text style={styles.textoBotaoMensagem}>
                  Enviar mensagem
                </Text>
              </TouchableOpacity>
            )}

            {isOwner && <PrivacyNoticeLink />}
          </ScrollView>

          <Modal
            visible={modalAvaliarVisivel}
            animationType="slide"
            transparent={true}
            onRequestClose={() => setModalAvaliarVisivel(false)}
          >
            <KeyboardAvoidingView
              style={styles.modalOverlay}
              behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
              <ScrollView
                style={styles.modalContent}
                contentContainerStyle={{
                  padding: 24,
                  paddingBottom: Math.max(24, insets.bottom + 12),
                  gap: 16,
                }}
                keyboardShouldPersistTaps="handled"
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{t('perfil_prof.modal_titulo')}</Text>
                  <Pressable onPress={() => setModalAvaliarVisivel(false)}>
                    <Feather name="x" size={20} color="#64748b" />
                  </Pressable>
                </View>

                <Text style={styles.modalLabel}>{t('perfil_prof.modal.quantas_estrelas')}</Text>

                <View style={styles.modalStarsRow}>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <Pressable key={num} onPress={() => setNotaSelecionada(num)}>
                      <Ionicons
                        name={num <= notaSelecionada ? "star" : "star-outline"}
                        size={36}
                        color="#eab308"
                        style={{ marginHorizontal: 6 }}
                      />
                    </Pressable>
                  ))}
                </View>

                <Text style={styles.modalLabel}>{t('perfil_prof.modal.escreva_comentario')} </Text>

                <TextInput
                  style={styles.modalInput}
                  placeholder={t('perfil_prof.modal.placeholder_experiencia')}
                  placeholderTextColor="#94a3b8"
                  value={novoComentario}
                  onChangeText={setNovoComentario}
                  multiline={true}
                  numberOfLines={4}
                />

                <Pressable
                  style={[styles.btnEnviarAvaliacao, enviandoAvaliacao && { backgroundColor: "#94a3b8" }]}
                  onPress={handleEnviarAvaliacao}
                  disabled={enviandoAvaliacao}
                >
                  {enviandoAvaliacao ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.btnEnviarAvaliacaoText}>{t('perfil_prof.modal.submeter_btn')}</Text>
                  )}
                </Pressable>
              </ScrollView>
            </KeyboardAvoidingView>
          </Modal>
          <VisualizadorImagem
            visivel={imagemAmpliada !== null}
            imagemUrl={imagemAmpliada}
            imagens={imagensGaleria.map((img) => img.imagem_url)}
            aoFechar={() => setImagemAmpliada(null)}
          />
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#fff"
  },
  fixedHeader: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    zIndex: 10
  },

  botaoMensagem: {
    flexDirection: "row",
    backgroundColor: "#2c72a8",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 12,
  },

  textoBotaoMensagem: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  coverContainer: {
    width: "100%",
    height: 120,
    backgroundColor: "#2c72a8",
    position: "relative",
    justifyContent: "flex-end",
    paddingBottom: 12,
  },
  coverNameWrapper: {
    marginLeft: 130,
    paddingRight: 16,
  },
  profNameCover: {
    fontSize: 22,
    fontWeight: "700",
    color: "#ffffff",
    textAlign: "center",
  },
  headerInfoHorizontal: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: -45,
    marginBottom: 12,
  },
  profileHeaderContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#fff",
    borderWidth: 3,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
  infoRightCol: {
    flex: 1,
    alignItems: "center",
    marginTop: 52,
    paddingLeft: 8,
    alignSelf: "stretch",
  },
  profArea: {
    fontSize: 14,
    color: "#334155",
    fontWeight: "700",
    textAlign: "center",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  stars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  ratingCount: {
    fontSize: 13,
    color: "#64748b",
    marginLeft: 6,
    fontWeight: "500",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 6,
    //width: "100%",
    paddingHorizontal: 16,
    gap: 6,
  },
  locationIcon: {
    marginTop: 2,
  },
  locationTextContainer: {
    maxWidth: "85%",
  },
  locationText: {
    fontSize: 13,
    color: "#475569",
    textAlign: "center",
    lineHeight: 17,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  tabsWrapper: {
    width: "100%",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  tabsContainerFixed: {
    flexDirection: "row",
    width: "100%",
    paddingHorizontal: 8,
  },

  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTab: {
    borderBottomColor: "#0b51c5"
  },
  tabText: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "500",
    textAlign: "center",
  },
  activeTabText: {
    color: "#0b51c5",
    fontWeight: "700",
  },
  scrollContainer: {
    flex: 1
  },
  sectionBlock: {
    marginBottom: 24
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12
  },
  contentText: {
    fontSize: 15,
    color: "#334155",
    lineHeight: 22
  },
  infoDetailsGrid: {
    gap: 14,
    backgroundColor: "#f8fafc",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f1f5f9"
  },
  infoDetailRow: {
    flexDirection: "row",
    alignItems: "center"
  },
  infoDetailIcon: {
    marginRight: 10,
    width: 16
  },
  infoDetailText: {
    fontSize: 14,
    color: "#475569"
  },
  galeriaContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 4
  },
  galeriaItem: {
    width: (width - 72) / 3,
    height: (width - 72) / 3,
    borderRadius: 8,
    backgroundColor: "#f1f5f9"
  },
  emptyText: {
    fontSize: 14,
    color: "#94a3b8",
    fontStyle: "italic",
    marginTop: 4
  },
  evaluationCard: {
    backgroundColor: "#f8fafc",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f1f5f9"
  },
  evaluatorHeader: {
    flexDirection: "row",
    alignItems: "center"
  },
  evaluatorAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#cbd5e1",
    overflow: "hidden",
    marginTop: 2,
  },
  evaluatorAvatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
    resizeMode: "cover",
  },
  evaluatorName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4
  },
  avaliacoesHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12
  },
  btnAbrirAvaliar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eab308",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16
  },
  btnAbrirAvaliarText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600"
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end"
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
    flexGrow: 0,
    flexShrink: 1,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 12
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b"
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginTop: 4
  },
  modalStarsRow: {
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: 10
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 14,
    height: 100,
    textAlignVertical: "top",
    fontSize: 14,
    color: "#334155",
    backgroundColor: "#f8fafc"
  },
  btnEnviarAvaliacao: {
    backgroundColor: "#0b51c5",
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8
  },
  btnEnviarAvaliacaoText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600"
  }
});
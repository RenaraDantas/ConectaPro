import { Feather } from "@expo/vector-icons";
import { Buffer } from "buffer";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { Link, router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import * as ReactNative from 'react-native';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/button";
import { Input } from "../components/input";
import { PrivacyNotice } from "../components/privacyNotice";
import { removerBloqueioManual, removerPerfilEncerrado } from "../services/biometriaService";
import { confirmarLoginComSenha, supabase } from "../services/supabase";
import { PRIVACY_NOTICE_LANGUAGE, PRIVACY_NOTICE_VERSION } from "../utils/privacyNotice";

export default function CadastroProf() {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(false);
  const [avisoVisivel, setAvisoVisivel] = useState(false);
  const cadastroEmCurso = useRef(false);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [nome, setNome] = useState("");
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");

  const [rua, setRua] = useState("");
  const [cidade, setCidade] = useState("");
  const [postcode, setPostcode] = useState("");

  const [listaIdiomasAberta, setListaIdiomasAberta] = useState(false);
  const [listaAreaAberta, setListaAreaAberta] = useState(false);

  const [idiomasSelecionados, setIdiomasSelecionados] = useState<string[]>([]);
  const [textoBuscaIdioma, setTextoBuscaIdioma] = useState("");

  const listaIdiomas = [
    { label: "Deutsch", value: "de" },
    { label: "English", value: "en" },
    { label: "Español", value: "es" },
    { label: "Français", value: "fr" },
    { label: "हिन्दी", value: "hi" },
    { label: "Italian", value: "it" },
    { label: "普通话", value: "zh" },
    { label: "Română", value: "ro" },
    { label: "Português", value: "pt" },
    { label: "Русский", value: "ru" },
    { label: "Українська", value: "uk" },
    { label: "اردو", value: "ur" },
  ];

  const listaAreasAtuacao = [
    { label: t('cadastro_prof.areas.advogado'), value: "Advogado" },
    { label: t('cadastro_prof.areas.artesanato'), value: "Artesanato" },
    { label: t('cadastro_prof.areas.assistencia_tecnica'), value: "Assistência Técnica" },
    { label: t('cadastro_prof.areas.cuidadora_crianca'), value: "Babá" },
    { label: t('cadastro_prof.areas.aulas_privadas'), value: "Explicações" },
    { label: t('cadastro_prof.areas.beleza_estetica'), value: "Beleza e Estética" },
    { label: t('cadastro_prof.areas.canalizador'), value: "Canalizador" },
    { label: t('cadastro_prof.areas.carpintaria'), value: "Carpintaria" },
    { label: t('cadastro_prof.areas.chaveiro'), value: "Chaveiro" },
    { label: t('cadastro_prof.areas.climatizacao'), value: "Climatização" },
    { label: t('cadastro_prof.areas.confeitaria'), value: "Confeitaria" },
    { label: t('cadastro_prof.areas.costura'), value: "Costura" },
    { label: t('cadastro_prof.areas.cozinheiro'), value: "Cozinheiro" },
    { label: t('cadastro_prof.areas.cuidado_animais'), value: "Cuidado de Animais" },
    { label: t('cadastro_prof.areas.dentista'), value: "Dentista" },
    { label: t('cadastro_prof.areas.eletricista'), value: "Eletricista" },
    { label: t('cadastro_prof.areas.entregas'), value: "Entregas" },
    { label: t('cadastro_prof.areas.faz_tudo'), value: "Faz tudo" },
    { label: t('cadastro_prof.areas.fotografia'), value: "Fotografia" },
    { label: t('cadastro_prof.areas.jardinagem'), value: "Jardinagem" },
    { label: t('cadastro_prof.areas.limpeza'), value: "Limpeza" },
    { label: t('cadastro_prof.areas.mercado_talho'), value: "Mercado/Talho" },
    { label: t('cadastro_prof.areas.montagem_moveis'), value: "Montagem de Móveis" },
    { label: t('cadastro_prof.areas.mudancas'), value: "Mudanças" },
    { label: t('cadastro_prof.areas.organizacao_eventos'), value: "Organização de Eventos" },
    { label: t('cadastro_prof.areas.pedreiro'), value: "Pedreiro" },
    { label: t('cadastro_prof.areas.pintura'), value: "Pintura" },
    { label: t('cadastro_prof.areas.programacao'), value: "Programação" },
    { label: t('cadastro_prof.areas.outros'), value: "Outros" },
  ].sort((a, b) => a.label.localeCompare(b.label));

  const [areaDeAtuacao, setAreaDeAtuacao] = useState("");
  const [tipoAtendimento, setTipoAtendimento] = useState<"domicilio" | "estabelecimento" | "ambos">("domicilio");
  const [sobreMim, setSobreMim] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [galeriaImagens, setGaleriaImagens] = useState<string[]>([]);
  const [siteUrl, setSiteUrl] = useState("");
  const [redesSociais, setRedesSociais] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const scrollViewRef = useRef<any>(null);

  async function handleBuscarLocalizacao() {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          t('cadastro_prof.alertas.permissao_necessaria'),
          t('cadastro_prof.alertas.permissao_gps_desc'));
        return;
      }
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = currentLocation.coords;
      const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });

      if (reverseGeocode && reverseGeocode.length > 0) {
        const place = reverseGeocode[0];

        const numeroCasa = place.streetNumber ? `${place.streetNumber}, ` : "";
        const nomeRuaCompleto = `${numeroCasa}${place.street || ""}`;

        setRua(nomeRuaCompleto.trim());
        setCidade(place.city || place.subregion || place.district || "");
        setPostcode(place.postalCode || "");
      }
    } catch (error) {
      Alert.alert(
        t('cadastro_prof.alertas.aviso'),
        t('cadastro_prof.alertas.erro_gps'));
    } finally {
      setLoadingLocation(false);
    }
  }

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        t('cadastro_prof.alertas.permissao_necessaria'),
        t('cadastro_prof.alertas.permissao_galeria_logo'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const pickGalleryImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        t('cadastro_prof.alertas.permissao_necessaria'),
        t('cadastro_prof.alertas.permissao_galeria_fotos'));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uris = result.assets.map(asset => asset.uri);
      setGaleriaImagens(uris);
    }
  };

  async function fazerUploadImagem(uriLocal: string, idUsuario: string, nomeArquivo: string) {
    try {
      const base64 = await FileSystem.readAsStringAsync(uriLocal, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const dataBinaria = Buffer.from(base64, "base64");
      const caminhoArquivo = `${idUsuario}/${nomeArquivo}`;

      const { error } = await supabase.storage
        .from("midias")
        .upload(caminhoArquivo, dataBinaria, {
          contentType: "image/jpeg",
          cacheControl: "3600",
          upsert: true,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from("midias")
        .getPublicUrl(caminhoArquivo);

      return publicUrlData.publicUrl;
    } catch (err: any) {
      console.error("Erro no upload de mídia:", err.message);
      return null;
    }
  }

  function handleSignUp() {
    if (cadastroEmCurso.current) return;

    if (!nome.trim() || !email.trim() || !password.trim()) {
      return Alert.alert(t('cadastro_prof.alertas.campo_obrigatorio'), t('cadastro_prof.alertas.preencha_base'));
    }
    if (!rua.trim()) {
      return Alert.alert(t('cadastro_prof.alertas.campo_obrigatorio'), t('cadastro_prof.alertas.preencha_rua'));
    }
    if (!cidade.trim()) {
      return Alert.alert(t('cadastro_prof.alertas.campo_obrigatorio'), t('cadastro_prof.alertas.preencha_cidade'));
    }
    if (!postcode.trim()) {
      return Alert.alert(t('cadastro_prof.alertas.campo_obrigatorio'), t('cadastro_prof.alertas.preencha_postcode'));
    }
    if (idiomasSelecionados.length === 0) {
      return Alert.alert(t('cadastro_prof.alertas.campo_obrigatorio'), t('cadastro_prof.alertas.selecione_idioma'));
    }
    if (!areaDeAtuacao) {
      return Alert.alert(t('cadastro_prof.alertas.campo_obrigatorio'), t('cadastro_prof.alertas.selecione_area'));
    }
    if (password.length < 6) {
      return Alert.alert(t('cadastro_prof.alertas.senha_fraca'), t('cadastro_prof.alertas.senha_minima'));
    }
    if (password !== confirmPassword) {
      return Alert.alert(t('cadastro_prof.alertas.erro_senhas'), t('cadastro_prof.alertas.senhas_incoerentes'));
    }

    Keyboard.dismiss();
    setAvisoVisivel(true);
  }

  async function criarConta() {
    if (cadastroEmCurso.current) return;
    cadastroEmCurso.current = true;
    setAvisoVisivel(false);

    try {
      setLoading(true);

      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            privacy_notice_version: PRIVACY_NOTICE_VERSION,
            privacy_notice_language: PRIVACY_NOTICE_LANGUAGE,
          },
        },
      });

      if (authError) throw authError;

      const uuidUsuario = authData?.user?.id;
      if (!uuidUsuario) throw new Error(t('cadastro_prof.alertas.falha_credenciais'));

      let logoUrlFinal = "";
      if (imageUri) {
        const urlRetornada = await fazerUploadImagem(imageUri, uuidUsuario, "logo_perfil.jpg");
        if (urlRetornada) logoUrlFinal = urlRetornada;
      }

      const numeroLocal = telefone
        .replace(/[^\d+]/g, "")
        .replace(/^(?:\+44|0044)/, "")
        .replace(/^0/, "");

      const telefoneCompleto = numeroLocal ? `+44 ${numeroLocal}` : "";

      const idiomasFormatadosString = idiomasSelecionados.join(", ");
      const enderecoCompletoBanco = `${rua.trim()}, ${cidade.trim()} - ${postcode.trim().toUpperCase()}`;

      const { error: dbError } = await supabase
        .from("profissionais")
        .insert([
          {
            id: uuidUsuario,
            nome: nome.trim(),
            nome_empresa: nomeEmpresa || nome,
            telefone: telefoneCompleto,
            email: email.trim(),
            endereco: enderecoCompletoBanco,
            postcode: postcode.trim().toUpperCase(),
            cidade: cidade.trim(),
            idiomas: idiomasFormatadosString,
            area_atuacao: areaDeAtuacao,
            tipo_atendimento: tipoAtendimento,
            sobre_mim: sobreMim,
            site_url: siteUrl,
            redes_sociais: redesSociais,
            logo_url: logoUrlFinal,
          }
        ]);

      if (dbError) throw dbError;

      if (galeriaImagens.length > 0) {
        const linhasGaleria = [];

        for (let i = 0; i < galeriaImagens.length; i++) {
          const uriFotoLocal = galeriaImagens[i];
          const nomeFoto = `galeria_foto_${i}_${Date.now()}.jpg`;

          const urlFotoNuvem = await fazerUploadImagem(uriFotoLocal, uuidUsuario, nomeFoto);

          if (urlFotoNuvem) {
            linhasGaleria.push({
              profissional_id: uuidUsuario,
              imagem_url: urlFotoNuvem,
            });
          }
        }

        if (linhasGaleria.length > 0) {
          const { error: galeriaError } = await supabase
            .from("profissional_galeria")
            .insert(linhasGaleria);

          if (galeriaError) {
            console.error("Erro ao gravar links da galeria no banco:", galeriaError.message);
          }
        }
      }

      const {
        data: { session },
        error: erroSessao,
      } = await supabase.auth.getSession();

      if (erroSessao) throw erroSessao;

      if (session?.user.id !== uuidUsuario) {
        throw new Error(t("cadastro_prof.alertas.falha_credenciais"));
      }

      await removerBloqueioManual();
      await removerPerfilEncerrado();
      confirmarLoginComSenha(uuidUsuario);

      router.replace({
        pathname: "/(tabsProf)/perfilProf",
        params: { solicitarBiometria: "true" },
      });

    } catch (err: any) {
      console.error("Erro no cadastro profissional:", err.code ?? err.status);
      if (err.message === "User already registered") {
        Alert.alert(
          t('cadastro_prof.alertas.email_em_uso'),
          t('cadastro_prof.alertas.email_associado')
        );
      } else {
        Alert.alert(
          t('cadastro_prof.alertas.erro_cadastrar'),
          t('cadastro_prof.alertas.erro_tente_novamente'));
      }
    } finally {
      cadastroEmCurso.current = false;
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: "height" })}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 20}
      >
        <ReactNative.ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[styles.scrollContainer]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.imageContainer}>
            <Image
              source={require("../assets/Cadastros.png")}
              style={styles.logoCadastro}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.title}>{t('cadastro_prof.titulo')}</Text>
          <Text style={styles.subtittle}>{t('cadastro_prof.subtitulo')}</Text>

          <View style={styles.form}>
            <Input icon="user" placeholder={t('cadastro_prof.nome_completo')} value={nome} onChangeText={setNome} />
            <Input icon="briefcase" placeholder={t('cadastro_prof.nome_empresa')} value={nomeEmpresa} onChangeText={setNomeEmpresa} />

            <Input
              placeholder={t('cadastro_prof.telefone')}
              keyboardType="phone-pad"
              value={telefone}
              onChangeText={setTelefone}
              leftComponent={
                <View style={styles.countryPickerContainer}>
                  <Feather name="phone" size={22} color="#2c72a8" />
                  <Text style={styles.callingCodeText}>+44</Text>
                  <View style={styles.divider} />
                </View>
              }
            />

            <Input icon="mail" placeholder={t('cadastro_prof.email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

            <View style={{ width: "100%" }}>
              <Input
                leftComponent={
                  <Pressable
                    onPress={handleBuscarLocalizacao}
                    disabled={loadingLocation}
                    style={{ paddingLeft: 7, paddingRight: 4, justifyContent: "center", alignItems: "center" }}
                  >
                    {loadingLocation ? (
                      <ActivityIndicator size="small" color="#2c72a8" />
                    ) : (
                      <Feather name="navigation" size={20} color="#2c72a8" />
                    )}
                  </Pressable>
                }
                placeholder={t('cadastro_prof.placeholder_rua')}
                value={rua}
                onChangeText={setRua}
              />
            </View>

            <Input
              icon="map-pin"
              placeholder={t('cadastro_prof.placeholder_cidade')}
              value={cidade}
              onChangeText={setCidade}
            />

            <Input
              icon="map"
              placeholder={t('cadastro_prof.placeholder_postcode')}
              value={postcode}
              onChangeText={setPostcode}
              autoCapitalize="characters"
            />

            {/* Idiomas */}
            <View style={{ width: "100%" }}>
              <View
                style={[
                  styles.multiSelectInputContainerSimulado,
                  { alignItems: "center" },
                ]}
              >
                <Feather
                  name="globe"
                  size={22}
                  color="#2c72a8"
                  style={[
                    styles.dropdownIconSimulado,
                    { marginTop: 0, alignSelf: "center" },
                  ]}
                />

                <View style={[styles.inputInternoWrapper, { gap: 6 }]}>
                  {idiomasSelecionados.length === 0 && (
                    <Text style={{ color: "#94a3b8", fontSize: 16 }}>
                      {t("cadastro_prof.placeholder_idiomas")}
                    </Text>
                  )}

                  {idiomasSelecionados.map((codigo) => {
                    const nome = listaIdiomas.find((idioma) => idioma.value === codigo)?.label ?? codigo;

                    return (
                      <View
                        key={codigo}
                        style={[
                          styles.selectedStyleDentro,
                          { width: "auto", marginRight: 0, marginVertical: 0 },
                        ]}
                      >
                        <Text style={[styles.textSelectedStyleDentro, { flex: 0 }]}>
                          {nome}
                        </Text>

                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${t("cadastro_prof.placeholder_idiomas")}: ${nome}, ×`}
                          onPress={() =>
                            setIdiomasSelecionados((anteriores) =>
                              anteriores.filter((idioma) => idioma !== codigo)
                            )
                          }
                          style={styles.closeButton}
                          hitSlop={6}
                        >
                          <Feather name="x" size={13} color="#1e40af" />
                        </Pressable>
                      </View>
                    );
                  })}
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("cadastro_prof.placeholder_idiomas")}
                  accessibilityState={{ expanded: listaIdiomasAberta }}
                  hitSlop={8}
                  style={{ paddingLeft: 8 }}
                  onPress={() => {
                    Keyboard.dismiss();
                    setTextoBuscaIdioma("");
                    setListaIdiomasAberta((aberta) => !aberta);
                    setListaAreaAberta(false);
                  }}
                >
                  <Feather
                    name={listaIdiomasAberta ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="#64748b"
                  />
                </Pressable>
              </View>

              {listaIdiomasAberta && (
                <View style={styles.caixaListaInline}>
                  <TextInput
                    style={[
                      styles.textInputNativoDentro,
                      { flex: 0, paddingHorizontal: 12 },
                    ]}
                    placeholder={t("cadastro_prof.placeholder_idiomas")}
                    placeholderTextColor="#94a3b8"
                    value={textoBuscaIdioma}
                    onChangeText={setTextoBuscaIdioma}
                  />

                  <ScrollView
                    nestedScrollEnabled
                    keyboardShouldPersistTaps="handled"
                    style={{ maxHeight: 200 }}
                  >
                    {listaIdiomas
                      .filter((idioma) =>
                        idioma.label
                          .toLowerCase()
                          .includes(textoBuscaIdioma.trim().toLowerCase())
                      )
                      .map((idioma) => {
                        const selecionado = idiomasSelecionados.includes(idioma.value);

                        return (
                          <Pressable
                            key={idioma.value}
                            style={[
                              styles.itemListaInline,
                              selecionado && styles.itemListaSelecionado,
                            ]}
                            onPress={() => {
                              setIdiomasSelecionados((anteriores) =>
                                anteriores.includes(idioma.value)
                                  ? anteriores.filter((codigo) => codigo !== idioma.value)
                                  : [...anteriores, idioma.value]
                              );
                              setTextoBuscaIdioma("");
                              setListaIdiomasAberta(false);
                              Keyboard.dismiss();
                            }}
                          >
                            <Text
                              style={[
                                styles.textoItemInline,
                                selecionado && styles.textoItemSelecionado,
                              ]}
                            >
                              {idioma.label}
                            </Text>
                            {selecionado && (
                              <Feather name="check" size={18} color="#2c72a8" />
                            )}
                          </Pressable>
                        );
                      })}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Área de atuação */}
            <View style={{ width: "100%" }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("cadastro_prof.placeholder_area")}
                accessibilityState={{ expanded: listaAreaAberta }}
                accessibilityValue={{ text: areaDeAtuacao }}
                onPress={() => {
                  Keyboard.dismiss();
                  setListaAreaAberta((aberta) => !aberta);
                  setListaIdiomasAberta(false);
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  height: 54,
                  backgroundColor: "#f8fafc",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderLeftWidth: 3,
                  borderRightWidth: 3,
                  borderColor: "#2c72a8",
                  paddingHorizontal: 14,
                }}
              >
                <Feather
                  name="tool"
                  size={22}
                  color="#2c72a8"
                  style={{ marginRight: 10 }}
                />

                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    fontSize: 16,
                    color: areaDeAtuacao ? "#222739" : "#94a3b8",
                  }}
                >
                  {areaDeAtuacao || t("cadastro_prof.placeholder_area")}
                </Text>

                <Feather
                  name={listaAreaAberta ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#64748b"
                />
              </Pressable>

              {listaAreaAberta && (
                <View
                  style={[
                    styles.caixaListaInline,
                    { marginTop: 1, borderColor: "#2c72a8" },
                  ]}
                >
                  <ScrollView
                    nestedScrollEnabled
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    style={{ maxHeight: 200 }}
                  >
                    {listaAreasAtuacao.map((area) => {
                      const selecionada = areaDeAtuacao === area.label;

                      return (
                        <Pressable
                          key={area.value}
                          accessibilityRole="button"
                          accessibilityState={{ selected: selecionada }}
                          style={[
                            styles.itemListaInline,
                            selecionada && styles.itemListaSelecionado,
                          ]}
                          onPress={() => {
                            setAreaDeAtuacao(area.label);
                            setListaAreaAberta(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.textoItemInline,
                              selecionada && styles.textoItemSelecionado,
                            ]}
                          >
                            {area.label}
                          </Text>

                          {selecionada && (
                            <Feather name="check" size={18} color="#2c72a8" />
                          )}
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              )}
            </View>

            <View style={styles.radioSection}>
              <Text style={styles.radioSectionTitle}>{t('cadastro_prof.tipo_atendimento')}</Text>
              <View style={styles.radioContainer}>
                <Pressable style={styles.radioRow} onPress={() => setTipoAtendimento("domicilio")}>
                  <View style={[styles.radioOuter, tipoAtendimento === "domicilio" && styles.radioOuterActive]}>
                    {tipoAtendimento === "domicilio" && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{t('cadastro_prof.domicilio')}</Text>
                </Pressable>

                <Pressable style={styles.radioRow} onPress={() => setTipoAtendimento("estabelecimento")}>
                  <View style={[styles.radioOuter, tipoAtendimento === "estabelecimento" && styles.radioOuterActive]}>
                    {tipoAtendimento === "estabelecimento" && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{t('cadastro_prof.estabelecimento')}</Text>
                </Pressable>

                <Pressable style={styles.radioRow} onPress={() => setTipoAtendimento("ambos")}>
                  <View style={[styles.radioOuter, tipoAtendimento === "ambos" && styles.radioOuterActive]}>
                    {tipoAtendimento === "ambos" && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{t('cadastro_prof.ambos')}</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.textAreaContainer}>
              <Input
                icon="align-left"
                placeholder={t('cadastro_prof.placeholder_sobre_mim')}
                value={sobreMim}
                onChangeText={setSobreMim}
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.uploadContainer}>
              <View style={styles.uploadLabelRow}>
                <Feather name="upload" size={20} color="#585860" style={{ marginRight: 8 }} />
                <Text style={styles.uploadText}>
                  {imageUri ? t('cadastro_prof.logo_selecionado') : t('cadastro_prof.enviar_logo')}
                </Text>
              </View>
              <Pressable style={styles.uploadButton} onPress={pickImage}>
                <Text style={styles.uploadButtonText}>
                  {imageUri ? t('cadastro_prof.alterar') : t('cadastro_prof.selecionar')}
                </Text>
              </Pressable>
            </View>

            <View style={styles.gallerySection}>
              <View style={styles.uploadLabelRow}>
                <Feather name="image" size={20} color="#585860" style={{ marginRight: 8 }} />
                <Text style={styles.uploadText}>{t('cadastro_prof.galeria_trabalhos')}</Text>
              </View>
              <Pressable style={styles.galleryButton} onPress={pickGalleryImages}>
                <Text style={styles.galleryButtonText}>
                  {galeriaImagens.length > 0
                    ? t('cadastro_prof.fotos_selecionadas', { count: galeriaImagens.length })
                    : t('cadastro_prof.selecionar_fotos')}
                </Text>
              </Pressable>
              {galeriaImagens.length > 0 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.miniaturesContainer}>
                  {galeriaImagens.map((uri, idx) => (
                    <Image key={idx} source={{ uri }} style={styles.miniatureImage} />
                  ))}
                </ScrollView>
              )}
            </View>

            <Input icon="link" placeholder={t('cadastro_prof.url_site')} onChangeText={setSiteUrl} value={siteUrl} autoCapitalize="none" />
            <Input icon="hash" placeholder={t('cadastro_prof.redes_sociais')} onChangeText={setRedesSociais} value={redesSociais} autoCapitalize="none" />

            <Input icon="lock" placeholder={t('cadastro_prof.criar_senha')} secureTextEntry onChangeText={setPassword} value={password} autoCapitalize="none" />
            <Input icon="lock" placeholder={t('cadastro_prof.confirmar_senha')} secureTextEntry onChangeText={setConfirmPassword} value={confirmPassword} autoCapitalize="none" />

            <Button label={loading ? t('cadastro_prof.criando_conta') : t('cadastro_prof.criar_conta_btn')} onPress={handleSignUp} disabled={loading} />
          </View>

          <Text style={styles.footerText}>
            {t('cadastro_prof.ja_tem_conta')}{" "}
            <Link href="/login" style={styles.footerLink}>
              {t('cadastro_prof.entre_aqui')}
            </Link>
          </Text>
        </ReactNative.ScrollView>
      </KeyboardAvoidingView>
      {avisoVisivel && (
        <PrivacyNotice
          visible={avisoVisivel}
          onClose={() => setAvisoVisivel(false)}
          onConfirm={criarConta}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 32,
    backgroundColor: "#fdfdfd",
    flexGrow: 1,
    paddingBottom: 50,
  },
  logoCadastro: {
    width: 330,
    height: 150,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 14,
  },
  imageContainer: {
    alignItems: "center",
    justifyContent: "flex-start",
  },
  title: {
    textAlign: "center",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 10,
  },
  subtittle: {
    textAlign: "center",
    fontSize: 16,
    marginBottom: 10,
  },
  form: {
    marginTop: 5,
    gap: 15,
  },
  countryPickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 8,
  },
  callingCodeText: {
    fontSize: 16,
    color: "#222739",
    fontWeight: "500",
    marginRight: 4,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: "#ccc",
    marginLeft: 4,
    marginRight: 4,
  },
  radioSection: {
    marginTop: 0,
    marginBottom: 10,
  },
  radioSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222739",
    marginBottom: 12,
  },
  radioContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  radioOuterActive: {
    borderColor: "#2c72a8",
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#2c72a8",
  },
  radioLabel: {
    fontSize: 14,
    color: "#222739",
  },
  caixaListaInline: {
    width: "100%",
    marginTop: 6,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    overflow: "hidden",
  },
  itemListaInline: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#e2e8f0",
  },
  itemListaSelecionado: {
    backgroundColor: "#eff6ff",
  },
  textoItemInline: {
    fontSize: 15,
    color: "#334155",
    fontWeight: "500",
  },
  textoItemSelecionado: {
    color: "#2c72a8",
    fontWeight: "700",
  },
  textAreaContainer: {
    borderColor: "#2c72a8",
    borderRadius: 8,
  },
  uploadContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  uploadLabelRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  uploadText: {
    fontSize: 15,
    color: "#222739",
  },
  uploadButton: {
    borderWidth: 1,
    borderColor: "#2c72a8",
    paddingVertical: 8,
    paddingHorizontal: 23,
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  uploadButtonText: {
    color: "#2c72a8",
    fontWeight: "600",
    fontSize: 14,
  },
  gallerySection: {
    marginTop: 8,
    gap: 10,
  },
  galleryButton: {
    borderWidth: 1,
    borderColor: "#2c72a8",
    borderStyle: "dashed",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#eff6ff",
  },
  galleryButtonText: {
    color: "#2c72a8",
    fontWeight: "600",
  },
  miniaturesContainer: {
    flexDirection: "row",
    marginTop: 8,
    gap: 8,
  },
  miniatureImage: {
    width: 60,
    height: 60,
    borderRadius: 6,
    marginRight: 8,
    backgroundColor: "#cbd5e1",
  },
  footerText: {
    textAlign: "center",
    marginTop: 24,
    color: "#585860",
  },
  footerLink: {
    color: "#222739",
    fontWeight: "500",
  },
  selectedStyleDentro: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 6,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginVertical: 4,
    marginRight: 6,
    alignSelf: "flex-start",
    width: "46%",
  },
  closeButton: {
    marginLeft: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  textSelectedStyleDentro: {
    fontSize: 11,
    color: "#1e40af",
    fontWeight: "500",
    flex: 1,
    marginRight: 4,
  },
  multiSelectInputContainerSimulado: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: "#2c72a8",
    borderRadius: 8,
    backgroundColor: "#fff",
    minHeight: 55,
    height: "auto",
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: "100%",
  },
  dropdownIconSimulado: {
    marginLeft: -5,
    marginRight: 12,
    marginTop: 8,
    alignSelf: "flex-start",
  },
  inputInternoWrapper: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  textInputNativoDentro: {
    flex: 1,
    minWidth: 120,
    height: 32,
    fontSize: 16,
    color: "#334155",
    padding: 0,
    margin: 0,
  },
});
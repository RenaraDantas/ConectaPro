import { identificarArea, traduzirArea } from "../../utils/areasAtuacao";
import { Feather } from "@expo/vector-icons";
import { Buffer } from "buffer";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/button";
import { Input } from "../../components/input";
import { supabase } from "../../services/supabase";

import { StatusBar } from "expo-status-bar";

export default function EditarPerfil() {
  const { t } = useTranslation();
  const [ecraAtivo, setEcrãAtivo] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setEcrãAtivo(true);

      return () => {
        setEcrãAtivo(false);
      };
    }, [])
  );
  
  const params = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [nome, setNome] = useState((params.nome as string) || "");
  const [nomeEmpresa, setNomeEmpresa] = useState((params.nomeEmpresa as string) || "");
  const [telefone, setTelefone] = useState((params.telefone as string) || "");

  const listaAreasAtuacao = [
    { label: t('editar_perfil.lista_areas.advogado'), value: "Advogado" },
     { label: t('editar_perfil.lista_areas.artesanato'), value: "Artesanato" },
    { label: t('editar_perfil.lista_areas.assistencia_tecnica'), value: "Assistência Técnica" },
    { label: t('editar_perfil.lista_areas.cuidadora_crianca'), value: "Babá" },
    { label: t('editar_perfil.lista_areas.aulas_privadas'), value: "Explicações" },
    { label: t('editar_perfil.lista_areas.beleza_estetica'), value: "Beleza e Estética" },
    { label: t('editar_perfil.lista_areas.canalizador'), value: "Canalizador" },
    { label: t('editar_perfil.lista_areas.carpintaria'), value: "Carpintaria" },
    { label: t('editar_perfil.lista_areas.chaveiro'), value: "Chaveiro" },
    { label: t('editar_perfil.lista_areas.climatizacao'), value: "Climatização" },
    { label: t('editar_perfil.lista_areas.confeitaria'), value: "Confeitaria" },
    { label: t('editar_perfil.lista_areas.costura'), value: "Costura" },
    { label: t('editar_perfil.lista_areas.cozinheiro'), value: "Cozinheiro" },
    { label: t('editar_perfil.lista_areas.cuidado_animais'), value: "Cuidado de Animais" },
    { label: t('editar_perfil.lista_areas.dentista'), value: "Dentista" },
    { label: t('editar_perfil.lista_areas.eletricista'), value: "Eletricista" },
    { label: t('editar_perfil.lista_areas.entregas'), value: "Entregas" },
    { label: t('editar_perfil.lista_areas.faz_tudo'), value: "Faz tudo" },
    { label: t('editar_perfil.lista_areas.fotografia'), value: "Fotografia" },
    { label: t('editar_perfil.lista_areas.jardinagem'), value: "Jardinagem" },
    { label: t('editar_perfil.lista_areas.limpeza'), value: "Limpeza" },
     { label: t('editar_perfil.lista_areas.mercado_talho'), value: "Mercado/Talho" },
    { label: t('editar_perfil.lista_areas.montagem_moveis'), value: "Montagem de Móveis" },
    { label: t('editar_perfil.lista_areas.mudancas'), value: "Mudanças" },
    { label: t('editar_perfil.lista_areas.organizacao_eventos'), value: "Organização de Eventos" },
    { label: t('editar_perfil.lista_areas.pedreiro'), value: "Pedreiro" },
    { label: t('editar_perfil.lista_areas.pintura'), value: "Pintura" },
    { label: t('editar_perfil.lista_areas.programacao'), value: "Programação" },
    { label: t('editar_perfil.lista_areas.outros'), value: "Outros" },
  ].sort((a, b) => a.label.localeCompare(b.label));

  const [rua, setRua] = useState("");
  const [cidade, setCidade] = useState("");
  const [postcode, setPostcode] = useState("");
  const [loadingLocation, setLoadingLocation] = useState(false);

  const [listaIdiomasAberta, setListaIdiomasAberta] = useState(false);
  const [listaAreaAberta, setListaAreaAberta] = useState(false);

  const contentScrollRef = useRef<any>(null);

  const [idiomasSelecionados, setIdiomasSelecionados] = useState<string[]>([]);

  const listaIdiomas = [
    { label: "Deutsch", value: "Deutsch" },
    { label: "English", value: "English" },
    { label: "Español", value: "Español" },
    { label: "Français", value: "Français" },
    { label: "हिन्दी", value: "हिन्दी" },
    { label: "Italian", value: "Italian" },
    { label: "普通话", value: "普通话" },
    { label: "Română", value: "Română" },
    { label: "Português", value: "Português" },
    { label: "Русский", value: "Русский" },
    { label: "Українська", value: "Українська" },
    { label: "اردو", value: "اردو" },
  ];


  const [areaDeAtuacao, setAreaDeAtuacao] = useState((params.areaDeAtuacao as string) || "");
  const [tipoAtendimento, setTipoAtendimento] = useState<"domicilio" | "estabelecimento" | "ambos">(
    (params.tipoAtendimento as any) || "domicilio"
  );
  const [sobreMim, setSobreMim] = useState((params.sobreMim as string) || "");
  const [imageUri, setImageUri] = useState<string | null>((params.logoUrl as string) || null);

  const [fotosNuvem, setFotosNuvem] = useState<{ id: string; imagem_url: string }[]>([]);
  const [novasFotosLocais, setNovasFotosLocais] = useState<string[]>([]);
  const [fotosParaDeletar, setFotosParaDeletar] = useState<string[]>([]);

  const [siteUrl, setSiteUrl] = useState((params.siteUrl as string) || "");
  const [redesSociais, setRedesSociais] = useState((params.redesSociais as string) || "");

  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);

  useEffect(() => {
    async function carregarDadosCadastro() {
      try {
        setLoading(true);

        const { data: sessionData } = await supabase.auth.getSession();
        const uuidLogado = sessionData?.session?.user?.id;

        if (!uuidLogado) {
          Alert.alert(
            t('editar_perfil.alertas.erro_titulo'),
            t('editar_perfil.alertas.sessao_expirada'));
          return router.replace("./landing.tsx");
        }
        const { data, error } = await supabase
          .from('profissionais')
          .select('*')
          .eq('id', uuidLogado)
          .single();

        if (error && error.code !== 'PGRST116') throw error;

        if (data) {
          setNome(data.nome || "");
          setNomeEmpresa(data.nome_empresa || "");
          setTelefone(data.telefone || "");
          setAreaDeAtuacao(data.area_atuacao || "");
          setTipoAtendimento(data.tipo_atendimento || "domicilio");
          setSobreMim(data.sobre_mim || "");
          setSiteUrl(data.site_url || "");
          setRedesSociais(data.redes_sociais || "");
          setImageUri(data.logo_url || null);

          const enderecoCompleto = data.endereco || "";

          try {
            const enderecoLimpo = enderecoCompleto.replace(/\s*\([^)]+\)/, "").trim();

            const partesVirgula = enderecoLimpo.split(", ");
            if (partesVirgula.length >= 2) {
              setRua(partesVirgula[0].trim());

              const resto = partesVirgula[1].split(" - ");
              setCidade(resto[0] ? resto[0].trim() : "");
              setPostcode(resto[1] ? resto[1].trim().toUpperCase() : "");
            } else {
              setRua(enderecoLimpo);
            }
          } catch (e) {
            setRua(enderecoCompleto);
          }

          if (data.idiomas) {
            setIdiomasSelecionados(data.idiomas.split(", ").map((i: string) => i.trim()));
          } else {
            setIdiomasSelecionados([]);
          }

          const { data: galeriaData } = await supabase
            .from("profissional_galeria")
            .select("id, imagem_url")
            .eq("profissional_id", uuidLogado);

          setFotosNuvem(galeriaData || []);
        }
      } catch (error: any) {
        console.error("Erro ao buscar dados do cadastro na edição:", error.message);
        Alert.alert(
          t('editar_perfil.alertas.erro_titulo'),
          t('editar_perfil.alertas.erro_carregar_dados'));
      } finally {
        setLoading(false);
      }
    }
    carregarDadosCadastro();
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        t('editar_perfil.alertas.permissao_necessaria'),
        t('editar_perfil.alertas.permissao_galeria_logo'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const escolherMaisFotosGaleria = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        t('editar_perfil.alertas.permissao_necessaria'),
        t('editar_perfil.alertas.permissao_galeria_fotos'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uris = result.assets.map(asset => asset.uri);
      setNovasFotosLocais(prev => [...prev, ...uris]);
    }
  };

  function removerFotoDaGaleria(foto: { id?: string; uri: string }) {
    if (foto.id) {
      setFotosParaDeletar(prev => [...prev, foto.id!]);
      setFotosNuvem(prev => prev.filter(f => f.id !== foto.id));
    } else {
      setNovasFotosLocais(prev => prev.filter(uri => uri !== foto.uri));
    }
  }

  async function fazerUploadImagemEdicao(uriLocal: string, idUser: string, nomeArquivo: string) {
    try {
      if (uriLocal.startsWith("http")) return uriLocal;

      const base64 = await FileSystem.readAsStringAsync(uriLocal, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const dataBinaria = Buffer.from(base64, "base64");
      const caminhoArquivo = `${idUser}/${nomeArquivo}`;

      const { error } = await supabase.storage
        .from("midias")
        .upload(caminhoArquivo, dataBinaria, {
          contentType: "image/jpeg",
          cacheControl: "3600",
          upsert: true,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage.from("midias").getPublicUrl(caminhoArquivo);
      return publicUrlData.publicUrl;
    } catch (err: any) {
      console.error("Erro no upload do logo da edição:", err.message);
      return uriLocal;
    }
  }

  async function handleBuscarLocalizacao() {
    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          t('editar_perfil.alertas.permissao_necessaria'),
          t('editar_perfil.alertas.permissao_gps_desc'));
        return;
      }
      const currentLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = currentLocation.coords;
      const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });

      if (reverseGeocode && reverseGeocode.length > 0) {
        const place = reverseGeocode[0];
        const numeroCasa = place.streetNumber ? `${place.streetNumber}, ` : "";

        setRua(`${numeroCasa}${place.street || ""}`.trim());
        setCidade(place.city || place.subregion || place.district || "");
        setPostcode(place.postalCode || "");
      }
    } catch (error) {
      Alert.alert(
        t('editar_perfil.alertas.aviso_titulo'),
        t('editar_perfil.alertas.erro_gps'));
    } finally {
      setLoadingLocation(false);
    }
  }

  async function handleSalvarEdicao() {
    try {
      setLoading(true);
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;

      const uuidLogado = userData?.user?.id;

      if (!uuidLogado) {
        throw new Error(t('editar_perfil.alertas.sessao_expirada'));
      }

      let logoUrlFinal = imageUri;
      if (imageUri && !imageUri.startsWith("http")) {
        const urlNuvem = await fazerUploadImagemEdicao(imageUri, uuidLogado, `logo_edicao_${Date.now()}.jpg`);
        if (urlNuvem) logoUrlFinal = urlNuvem;
      }

      if (fotosParaDeletar.length > 0) {
        const { error: deleteError } = await supabase
          .from("profissional_galeria")
          .delete()
          .in("id", fotosParaDeletar);

        if (deleteError) {
          console.error("❌ Erro ao remover fotos antigas do Supabase:", deleteError.message);
          throw deleteError;
        }
      }

      if (novasFotosLocais.length > 0) {
        const novasLinhasGaleria = [];

        for (let i = 0; i < novasFotosLocais.length; i++) {
          const uriLocal = novasFotosLocais[i];
          const nomeFoto = `galeria_edicao_${i}_${Date.now()}.jpg`;
          const urlNuvem = await fazerUploadImagemEdicao(uriLocal, uuidLogado, nomeFoto);

          if (urlNuvem) {
            novasLinhasGaleria.push({
              profissional_id: uuidLogado,
              imagem_url: urlNuvem,
            });
          }
        }
        if (novasLinhasGaleria.length > 0) {
          const { error: insertGaleriaError } = await supabase
            .from("profissional_galeria")
            .insert(novasLinhasGaleria);
          if (insertGaleriaError) throw insertGaleriaError;
        }
      }
      const idiomasFormatadosString = idiomasSelecionados.join(", ");
      const enderecoCompletoBanco = `${rua.trim()}, ${cidade.trim()} - ${postcode.trim().toUpperCase()}`;

      const { data: dataUpdate, error } = await supabase
        .from("profissionais")
        .update({
          nome: nome.trim(),
          nome_empresa: nomeEmpresa.trim(),
          telefone: telefone.trim(),
          endereco: enderecoCompletoBanco,
          idiomas: idiomasFormatadosString,
          area_atuacao: areaDeAtuacao.trim(),
          tipo_atendimento: tipoAtendimento,
          sobre_mim: sobreMim.trim(),
          logo_url: logoUrlFinal,
          site_url: siteUrl.trim(),
          redes_sociais: redesSociais.trim(),
        })
        .eq("id", uuidLogado)
        .select();
      if (error) throw error;

      if (!dataUpdate || dataUpdate.length === 0) {
        console.warn("AVISO: O banco de dados retornou um array vazio. Nenhuma linha foi atualizada!");
        return Alert.alert(
          t('editar_perfil.alertas.aviso_gravacao'),
          t('editar_perfil.alertas.perfil_nao_encontrado')
        );
      }
      Alert.alert(
        t('editar_perfil.alertas.perfil_atualizado'),
        t('editar_perfil.alertas.sucesso_salvar'), [
        {
          text: "OK",
          onPress: () => {
            router.replace("/(tabsProf)/perfilProf");
          },
        },
      ]);
    } catch (error: any) {
      console.error("ERRO NO PROCESSO DE SALVAMENTO:", error.message);
      Alert.alert(
        t('editar_perfil.alertas.erro_salvar'),
        t('editar_perfil.alertas.tente_novamente'));
    } finally {
      setLoading(false);
    }
  }
  async function handleExcluirContaDefinitiva() {
    try {
      setLoading(true);
      setModalExcluirVisivel(false);

      const { data: sessionData } = await supabase.auth.getSession();
      const uuidLogado = sessionData?.session?.user?.id;

      if (!uuidLogado) {
        throw new Error(t('editar_perfil.alertas.sessao_expirada'));
      }

      const { error: dbError } = await supabase
        .from("profissionais")
        .delete()
        .eq("id", uuidLogado);

      if (dbError) throw dbError;

      const { error: authError } = await supabase.auth.signOut();
      if (authError) throw authError;

      Alert.alert(
        t('editar_perfil.alertas.conta_eliminada'),
        t('editar_perfil.alertas.sucesso_excluir'),
        [
          {
            text: "OK",
            onPress: () => router.replace("/landing" as any),
          },
        ]
      );

    } catch (err: any) {
      console.error("Erro ao excluir conta:", err.message);
      Alert.alert(
        t('editar_perfil.alertas.erro_processar'),
        t('editar_perfil.alertas.tente_mais_tarde'));
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0b51c5" />
        <Text style={{ marginTop: 10, color: "#64748b" }}>{t('editar_perfil.carregando_dados_perfil')}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }} edges={["top", "bottom"]}>
      {ecraAtivo && <StatusBar hidden={false} style="dark" />}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.select({ ios: "padding", android: "height" })}
      >
        <ScrollView
          ref={contentScrollRef}
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>{t('editar_perfil.titulo')}</Text>

          <View style={styles.imageEditSection}>
            <Image
              source={{ uri: imageUri || "https://unsplash.com" }}
              style={styles.avatar}
            />
            <Pressable style={styles.changeImageBtn} onPress={pickImage}>
              <Feather name="camera" size={16} color="#fff" />
              <Text style={styles.changeImageText}>{t('editar_perfil.alterar_logo')}</Text>
            </Pressable>
          </View>

          <View style={styles.form}>
            <Input icon="user" placeholder={t('editar_perfil.nome_completo')} value={nome} onChangeText={setNome} />
            <Input icon="briefcase" placeholder={t('editar_perfil.nome_empresa')} value={nomeEmpresa} onChangeText={setNomeEmpresa} />
            <Input icon="phone" placeholder={t('editar_perfil.telefone')} value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />

            <View style={{ width: "100%" }}>
              <Input
                leftComponent={
                  <Pressable
                    onPress={handleBuscarLocalizacao}
                    disabled={loadingLocation}
                    style={{ paddingLeft: 12, paddingRight: 4, justifyContent: "center", alignItems: "center" }}
                  >
                    {loadingLocation ? (
                      <ActivityIndicator size="small" color="#2c72a8" />
                    ) : (
                      <Feather name="navigation" size={20} color="#2c72a8" />
                    )}
                  </Pressable>
                }
                placeholder={t('editar_perfil.placeholder_rua')}
                value={rua}
                onChangeText={setRua}
              />
            </View>

            <Input
              icon="map-pin"
              placeholder={t('editar_perfil.placeholder_cidade')}
              value={cidade}
              onChangeText={setCidade}
            />

            <Input
              icon="map"
              placeholder={t('editar_perfil.placeholder_postcode')}
              value={postcode}
              onChangeText={(txt) => setPostcode(txt.toUpperCase())}
              autoCapitalize="characters"
            />

            <View style={{ width: "100%" }}>
              <Pressable
                onPress={() => {
                  Keyboard.dismiss();
                  setListaIdiomasAberta(!listaIdiomasAberta);
                  setListaAreaAberta(false);
                }}
                style={styles.multiSelectInputContainerSimulado}
              >
                <Feather name="globe" size={22} color="#2c72a8" style={styles.dropdownIconSimulado} />

                <View style={styles.inputInternoWrapper}>
                  {idiomasSelecionados.length === 0 ? (
                    <Text style={styles.placeholderSimulado}>
                      {t('cadastro_prof.placeholder_idiomas')}
                    </Text>
                  ) : (
                    idiomasSelecionados.map((idm) => {
                      const idiomaLabel = listaIdiomas.find(
                        l => l.value.toLowerCase() === idm.trim().toLowerCase() || l.label.toLowerCase() === idm.trim().toLowerCase()
                      )?.label || idm;
                      return (
                        <View key={idm} style={styles.selectedStyleDentro}>
                          <Text style={styles.textSelectedStyleDentro}>{idiomaLabel}</Text>
                          <Pressable
                            onPress={() => setIdiomasSelecionados(prev => prev.filter(i => i !== idm))}
                            style={styles.closeButton}
                          >
                            <Feather name="x" size={13} color="#1e40af" />
                          </Pressable>
                        </View>
                      );
                    })
                  )}
                </View>

                <Feather
                  name={listaIdiomasAberta ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#64748b"
                  style={{ marginLeft: 6 }}
                />
              </Pressable>

              {listaIdiomasAberta && (
                <View style={styles.caixaListaInline}>
                  <ScrollView
                    nestedScrollEnabled={true}
                    showsVerticalScrollIndicator={false}
                    style={{ maxHeight: 200 }}
                  >
                    {listaIdiomas.map((item) => {
                      const jaSelecionado = idiomasSelecionados.includes(item.value);
                      return (
                        <Pressable
                          key={item.value}
                          style={[
                            styles.itemListaInline,
                            jaSelecionado && styles.itemListaSelecionado
                          ]}
                          onPress={() => {
                            if (jaSelecionado) {
                              setIdiomasSelecionados(prev => prev.filter(i => i !== item.value));
                            } else {
                              setIdiomasSelecionados(prev => [...prev, item.value]);
                            }

                            setListaIdiomasAberta(false);
                          }}
                        >
                          <Text style={[
                            styles.textoItemInline,
                            jaSelecionado && styles.textoItemSelecionado
                          ]}>
                            {item.label}
                          </Text>
                          {jaSelecionado && (
                            <Feather name="check" size={18} color="#2c72a8" />
                          )}
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              )}
            </View>

            <View style={{ width: "100%" }}>
              <Pressable
                onPress={() => {
                  Keyboard.dismiss();
                  setListaAreaAberta(!listaAreaAberta);
                  setListaIdiomasAberta(false);
                }}
                style={styles.selectSimuladoContainer}
              >
                <Feather name="tool" size={22} color="#2c72a8" style={{ marginRight: 10 }} />

                <Text
                  style={areaDeAtuacao ? styles.textoSelecionadoSimulado : styles.placeholderSimulado}
                  numberOfLines={1}
                >
                  {traduzirArea(areaDeAtuacao) || t('cadastro_prof.placeholder_area')}
                </Text>

                <Feather
                  name={listaAreaAberta ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#64748b"
                  style={{ marginLeft: "auto" }}
                />
              </Pressable>

              {listaAreaAberta && (
                <View style={styles.caixaListaInline}>
                  <ScrollView
                    nestedScrollEnabled={true}
                    showsVerticalScrollIndicator={false}
                    style={{ maxHeight: 200 }}
                  >
                    {listaAreasAtuacao.map((item) => {
                      const areaSelecionada = identificarArea(areaDeAtuacao);
                        const selecionada = areaDeAtuacao === item.label ||
                          (areaSelecionada !== null && areaSelecionada === identificarArea(item.value));
                      return (
                        <Pressable
                          key={item.value}
                          style={[
                            styles.itemListaInline,
                            selecionada && styles.itemListaSelecionado
                          ]}
                          onPress={() => {
                            setAreaDeAtuacao(item.label);
                            setListaAreaAberta(false);
                          }}
                        >
                          <Text style={[
                            styles.textoItemInline,
                            selecionada && styles.textoItemSelecionado
                          ]}>
                            {item.label}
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

            <Input icon="link" placeholder={t('editar_perfil.url_site')} value={siteUrl} onChangeText={setSiteUrl} autoCapitalize="none" />
            <Input icon="hash" placeholder={t('editar_perfil.redes_sociais')} value={redesSociais} onChangeText={setRedesSociais} autoCapitalize="none" />

            <Input
              icon="align-left"
              placeholder={t('editar_perfil.placeholder_sobre_mim')}
              value={sobreMim}
              onChangeText={setSobreMim}
              multiline={true}
              numberOfLines={4}
              containerStyle={{ alignItems: 'flex-start', paddingTop: 12 }}
              style={{ textAlignVertical: 'top' }}
            />

            <View style={styles.radioSection}>
              <Text style={styles.radioSectionTitle}>{t('editar_perfil.tipo_atendimento')}</Text>
              <View style={styles.radioContainer}>
                <Pressable style={styles.radioRow} onPress={() => setTipoAtendimento("domicilio")}>
                  <View style={[styles.radioOuter, tipoAtendimento === "domicilio" && styles.radioOuterActive]}>
                    {tipoAtendimento === "domicilio" && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{t('editar_perfil.domicilio')}</Text>
                </Pressable>

                <Pressable style={styles.radioRow} onPress={() => setTipoAtendimento("estabelecimento")}>
                  <View style={[styles.radioOuter, tipoAtendimento === "estabelecimento" && styles.radioOuterActive]}>
                    {tipoAtendimento === "estabelecimento" && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{t('editar_perfil.estabelecimento')}</Text>
                </Pressable>

                <Pressable style={styles.radioRow} onPress={() => setTipoAtendimento("ambos")}>
                  <View style={[styles.radioOuter, tipoAtendimento === "ambos" && styles.radioOuterActive]}>
                    {tipoAtendimento === "ambos" && <View style={styles.radioInner} />}
                  </View>
                  <Text style={styles.radioLabel}>{t('editar_perfil.ambos')}</Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.galeriaEditSection}>
              <Text style={styles.galeriaSectionTitle}>{t('editar_perfil.galeria_titulo')}</Text>
              <Text style={styles.galeriaSectionSubtitle}>{t('editar_perfil.galeria_subtitulo')}.</Text>

              <View style={styles.galeriaGrid}>
                <Pressable style={styles.btnAdicionarFotoQuadrado} onPress={escolherMaisFotosGaleria}>
                  <Feather name="plus" size={28} color="#2c72a8" />
                  <Text style={styles.btnAdicionarFotoTexto}>{t('editar_perfil.adicionar')}</Text>
                </Pressable>

                {fotosNuvem.map((foto) => (
                  <View key={foto.id} style={styles.fotoQuadradoWrapper}>
                    <Image source={{ uri: foto.imagem_url }} style={styles.fotoGaleriaItem} />
                    <Pressable
                      style={styles.btnRemoverFotoX}
                      onPress={() => removerFotoDaGaleria({ id: foto.id, uri: foto.imagem_url })}
                    >
                      <Feather name="x" size={12} color="#fff" />
                    </Pressable>
                  </View>
                ))}

                {novasFotosLocais.map((uri, idx) => (
                  <View key={`local-${idx}`} style={styles.fotoQuadradoWrapper}>
                    <Image source={{ uri: uri }} style={styles.fotoGaleriaItem} />
                    <View style={styles.badgeNovaFoto}><Text style={styles.badgeText}>{t('editar_perfil.badge_nova')}</Text></View>
                    <Pressable style={styles.btnRemoverFotoX} onPress={() => removerFotoDaGaleria({ uri: uri })}>
                      <Feather name="x" size={12} color="#fff" />
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>

            <Button label={t('editar_perfil.salvar_alteracoes')} onPress={handleSalvarEdicao} />

            <Pressable
              style={[styles.btnExcluirConta, loading && { opacity: 0.5 }]}
              onPress={() => setModalExcluirVisivel(true)}
              disabled={loading}
            >
              <Feather name="trash-2" size={16} color="#ef4444" />
              <Text style={styles.btnExcluirContaText}>{t('editar_perfil.excluir_conta_btn')}</Text>
            </Pressable>

            <Modal
              visible={modalExcluirVisivel}
              animationType="fade"
              transparent={true}
              onRequestClose={() => setModalExcluirVisivel(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalConfirmContent}>
                  <View style={styles.modalConfirmIconContainer}>
                    <Feather name="alert-triangle" size={32} color="#ef4444" />
                  </View>

                  <Text style={styles.modalConfirmTitle}>{t('editar_perfil.modal.titulo')}</Text>

                  <Text style={styles.modalConfirmDescription}>
                    {t('editar_perfil.modal.descricao_1')}
                    <Text style={{ fontWeight: "700" }}>
                      {t('editar_perfil.modal.descricao_destaque')}
                    </Text>
                    {t('editar_perfil.modal.descricao_2')}
                  </Text>

                  <View style={styles.modalConfirmButtonsRow}>
                    <Pressable
                      style={styles.btnConfirmCancelar}
                      onPress={() => setModalExcluirVisivel(false)}
                    >
                      <Text style={styles.btnConfirmCancelarText}>{t('editar_perfil.modal.cancelar_btn')}</Text>
                    </Pressable>

                    <Pressable
                      style={styles.btnConfirmExcluir}
                      onPress={handleExcluirContaDefinitiva}
                    >
                      <Text style={styles.btnConfirmExcluirText}>{t('editar_perfil.modal.confirmar_btn')}</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </Modal>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    padding: 32,
    paddingTop: 15,
    backgroundColor: "#fdfdfd",
    paddingBottom: 32,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f6f2f2",
  },
  title: {
    marginTop: 22,
    padding: 15,
    textAlign: "center",
    fontSize: 23,
    fontWeight: "700",
    color: "#1e293b",
  },
  imageEditSection: {
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#f1f5f9",
    borderWidth: 2,
    borderColor: "#cbd5e1",
  },
  changeImageBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2c72a8",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    gap: 6,
  },
  changeImageText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  form: {
    marginTop: 5,
    gap: 15,
  },
  selectSimuladoContainer: {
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
  },
  placeholderSimulado: {
    fontSize: 16,
    color: "#94a3b8",
    flex: 1,
  },
  textoSelecionadoSimulado: {
    fontSize: 16,
    color: "#222739",
    flex: 1,
  },
  caixaListaInline: {
    width: "100%",
    marginTop: 1,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#2c72a8",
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
  radioSection: {
    marginTop: 8,
  },
  radioSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 12,
  },
  radioContainer: {
    gap: 12,
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#cbd5e1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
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
    fontSize: 16,
    color: "#334155",
  },
  btnExcluirConta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: "#fa7777",
    height: 52,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
  },
  btnExcluirContaText: {
    color: "#ef4444",
    fontSize: 15,
    fontWeight: "600",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalConfirmContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    width: "85%",
    alignSelf: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalConfirmIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fef2f2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  modalConfirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  modalConfirmDescription: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  modalConfirmButtonsRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  btnConfirmCancelar: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
  },
  btnConfirmCancelarText: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "600",
  },
  btnConfirmExcluir: {
    flex: 1,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#ef4444",
    justifyContent: "center",
    alignItems: "center",
  },
  btnConfirmExcluirText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  galeriaEditSection: {
    marginTop: 12,
    marginBottom: 8,
  },
  galeriaSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  galeriaSectionSubtitle: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 14,
    marginTop: 2,
  },
  galeriaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  fotoQuadradoWrapper: {
    width: (Dimensions.get("window").width - 88) / 3,
    height: (Dimensions.get("window").width - 88) / 3,
    borderRadius: 10,
    position: "relative",
  },
  btnAdicionarFotoQuadrado: {
    width: (Dimensions.get("window").width - 88) / 3,
    height: (Dimensions.get("window").width - 88) / 3,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#2c72a8",
    borderStyle: "dashed",
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  btnAdicionarFotoTexto: {
    fontSize: 12,
    color: "#2c72a8",
    fontWeight: "600",
  },
  fotoGaleriaItem: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
  },
  btnRemoverFotoX: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#ef4444",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  badgeNovaFoto: {
    position: "absolute",
    bottom: 6,
    left: 6,
    backgroundColor: "#2c72a8",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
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
  textSelectedStyleDentro: {
    fontSize: 11,
    color: "#1e40af",
    fontWeight: "500",
    flex: 1,
    marginRight: 4,
  },
  closeButton: {
    marginLeft: 6,
    justifyContent: "center",
    alignItems: "center",
  }
});
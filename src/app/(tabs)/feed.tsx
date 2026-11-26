import { identificarArea, traduzirArea } from "../../utils/areasAtuacao";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { guardarBloqueioManual, guardarPerfilEncerrado } from "../../services/biometriaService";
import { supabase } from "../../services/supabase";

interface Prestador {
  id: string;
  nome: string;
  nome_empresa: string;
  area_atuacao: string;
  endereco: string;
  postcode?: string;
  cidade?: string;
  logo_url: string;
  sobre_mim: string;
  idiomas: string;
  tipo_atendimento: string;
}

export default function FeedBuscar() {
  const { t } = useTranslation();
  const [todosPrestadores, setTodosPrestadores] = useState<Prestador[]>([]);
  const [prestadoresFiltrados, setPrestadoresFiltrados] = useState<Prestador[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [idioma, setIdioma] = useState("");
  const [buscaServico, setBuscaServico] = useState("");
  const [regiao, setRegiao] = useState("");
  const [idiomasSelecionados] = useState<string[]>([]);
  const [areaDeAtuacao] = useState("");
  const [tipoAtendimento, setTipoAtendimento] = useState("");

  const listaAreasAtuacao = [
    { label: t('feed.areas_atuacao.advogado'), value: "Advogado" },
    { label: t('feed.areas_atuacao.artesanato'), value: "Artesanato" },
    { label: t('feed.areas_atuacao.assistencia_tecnica'), value: "Assistência Técnica" },
    { label: t('feed.areas_atuacao.aulas_privadas'), value: "Aulas Privadas" },
    { label: t('feed.areas_atuacao.beleza_estetica'), value: "Beleza e Estética" },
    { label: t('feed.areas_atuacao.canalizador'), value: "Canalizador" },
    { label: t('feed.areas_atuacao.carpintaria'), value: "Carpintaria" },
    { label: t('feed.areas_atuacao.chaveiro'), value: "Chaveiro" },
    { label: t('feed.areas_atuacao.climatizacao'), value: "Climatização" },
    { label: t('feed.areas_atuacao.confeitaria'), value: "Confeitaria" },
    { label: t('feed.areas_atuacao.costura'), value: "Costura" },
    { label: t('feed.areas_atuacao.cozinheiro'), value: "Cozinheiro" },
    { label: t('feed.areas_atuacao.cuidado_animais'), value: "Cuidado de Animais" },
    { label: t('feed.areas_atuacao.dentista'), value: "Dentista" },
    { label: t('feed.areas_atuacao.eletricista'), value: "Eletricista" },
    { label: t('feed.areas_atuacao.entregas'), value: "Entregas" },
    { label: t('feed.areas_atuacao.faz_tudo'), value: "Faz tudo" },
    { label: t('feed.areas_atuacao.fotografia'), value: "Fotografia" },
    { label: t('feed.areas_atuacao.jardinagem'), value: "Jardinagem" },
    { label: t('feed.areas_atuacao.limpeza'), value: "Limpeza" },
     { label: t('feed.areas_atuacao.mercado_talho'), value: "Mercado/Talho" },
    { label: t('feed.areas_atuacao.montagem_moveis'), value: "Montagem de Móveis" },
    { label: t('feed.areas_atuacao.mudancas'), value: "Mudanças" },
    { label: t('feed.areas_atuacao.organizacao'), value: "Organização de Eventos" },
    { label: t('feed.areas_atuacao.pedreiro'), value: "Pedreiro" },
    { label: t('feed.areas_atuacao.pintura'), value: "Pintura" },
    { label: t('feed.areas_atuacao.programacao'), value: "Programação" },
    { label: t('feed.areas_atuacao.outros'), value: "Outros" },
  ].sort((a, b) => a.label.localeCompare(b.label));

  const mapeamentoRegioesUK: Record<string, string[]> = {
    "London": ["BR", "CR", "DA", "E", "EC", "EN", "HA", "IG", "KT", "N", "NW", "RM", "SE", "SM", "SW", "TW", "UB", "W", "WC", "WD"],
    "South East": ["BN", "CT", "GU", "HP", "LU", "ME", "MK", "OX", "PO", "RG", "RH", "SL", "SO", "TN"],
    "South West": ["BA", "BH", "BS", "DT", "EX", "GL", "PL", "SN", "SP", "TA", "TQ", "TR"],
    "East of England": ["AL", "CB", "CM", "CO", "IP", "NR", "PE", "SG", "SS"],
    "West Midlands": ["B", "CV", "DY", "HR", "ST", "TF", "WR", "WS", "WV"],
    "East Midlands": ["DE", "LE", "LN", "NG", "NN"],
    "Yorkshire and the Humber": ["BD", "DN", "HD", "HG", "HU", "HX", "LS", "S", "WF", "YO"],
    "North West": ["BB", "BL", "CA", "CH", "CW", "FY", "L", "LA", "M", "OL", "PR", "SK", "WA", "WN"],
    "North East": ["DH", "DL", "NE", "SR", "TS"]
  };

  const listaIdiomas = [
    { label: t('feed.idiomas.en', { defaultValue: "Inglês" }), value: "Inglês" },
    { label: t('feed.idiomas.es', { defaultValue: "Espanhol" }), value: "Espanhol" },
    { label: t('feed.idiomas.fr', { defaultValue: "Francês" }), value: "Francês" },
    { label: t('feed.idiomas.hi', { defaultValue: "Hindi" }), value: "Hindi" },
    { label: t('feed.idiomas.it', { defaultValue: "Italiano" }), value: "Italiano" },
    { label: t('feed.idiomas.zh', { defaultValue: "Mandarin" }), value: "Mandarin" },
    { label: t('feed.idiomas.ro', { defaultValue: "Romeno" }), value: "Romeno" },
    { label: t('feed.idiomas.pt', { defaultValue: "Português" }), value: "Português" },
    { label: t('feed.idiomas.ru', { defaultValue: "Russo" }), value: "Russo" },
    { label: t('feed.idiomas.uk', { defaultValue: "Ucraniano" }), value: "Ucraniano" },
    { label: t('feed.idiomas.ur', { defaultValue: "Urdu" }), value: "Urdu" },
  ];

  async function bloquearESair() {
  try {
    await guardarBloqueioManual(true);
    await guardarPerfilEncerrado(true);

    router.replace({ pathname: "/landing", params: { bloquear: "true" }, });
  } catch (error) {
    console.error("Erro ao bloquear a ConectaPro:", error);

    Alert.alert(
      t("login.alertas.erro"),
      t("feed.alertas.erro_bloquear")
    );
  }
}

  async function carregarPrestadores() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("profissionais")
        .select("id, nome, nome_empresa, area_atuacao, endereco, postcode, logo_url, sobre_mim, idiomas, tipo_atendimento")
        .order("nome_empresa", { ascending: true });

      if (error) throw error;

      setTodosPrestadores(data || []);
      setPrestadoresFiltrados(data || []);
    } catch (error: any) {
      console.error("Erro ao listar profissionais:", error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }
  useEffect(() => {
    carregarPrestadores();
  }, []);

  function handleBuscar() {
    try {
      let resultado = todosPrestadores;

      if (buscaServico !== "") {
        const termoLimpo = buscaServico.toLowerCase().trim();
        const areaProcurada = identificarArea(buscaServico);
        resultado = resultado.filter(p => {
          const areaProf = p.area_atuacao ? p.area_atuacao.toLowerCase() : "";
          const sobreProf = p.sobre_mim ? p.sobre_mim.toLowerCase() : "";
          return areaProf.includes(termoLimpo) || sobreProf.includes(termoLimpo) ||
            (areaProcurada !== null && identificarArea(p.area_atuacao) === areaProcurada);
        });
      }

      if (areaDeAtuacao !== "") {
        const areaLimpa = areaDeAtuacao.toLowerCase().trim();
        resultado = resultado.filter(p =>
          p.area_atuacao && p.area_atuacao.toLowerCase().includes(areaLimpa)
        );
      }

      if (regiao !== "") {
        const regiaoDigitada = regiao.trim().toLowerCase();
        const chaveRegiao = Object.keys(mapeamentoRegioesUK).find(
          (key) => key.toLowerCase() === regiaoDigitada
        );

        if (chaveRegiao) {
          const prefixosPermitidos = mapeamentoRegioesUK[chaveRegiao];
          resultado = resultado.filter(p => {
            const postcodeProf = p.postcode ? String(p.postcode).toUpperCase().trim() : "";
            if (!postcodeProf) return false;

            const match = postcodeProf.match(/^[A-Z]+/);
            const prefixoProf = match ? match[0] : "";
            return prefixosPermitidos.includes(prefixoProf);
          });
        } else {
          resultado = resultado.filter(p => {
            const enderecoProf = p.endereco ? p.endereco.toLowerCase() : "";
            return enderecoProf.includes(regiaoDigitada);
          });
        }
      }
      if (idioma && idioma !== "") {
        const idiomaFiltroLimpo = idioma.toLowerCase().trim();

        resultado = resultado.filter(p => {
          if (!p.idiomas) return false;

          const idiomasProf = p.idiomas.toLowerCase();

          return idiomasProf.includes(idiomaFiltroLimpo);
        });
      }
      if (tipoAtendimento !== "") {
        resultado = resultado.filter(p =>
          p.tipo_atendimento && p.tipo_atendimento.toLowerCase() === tipoAtendimento.toLowerCase()
        );
      }
      setPrestadoresFiltrados(resultado);
    } catch (error) {
    }
  }
  useEffect(() => {
    if (todosPrestadores.length > 0) {
      handleBuscar();
    }
  }, [buscaServico, regiao, areaDeAtuacao, idiomasSelecionados, tipoAtendimento]);

  function handleLimparFiltros() {
    try {
      setBuscaServico("");
      setRegiao("");
      setIdioma("");
      if (typeof setTipoAtendimento === "function") setTipoAtendimento("");

      setPrestadoresFiltrados(todosPrestadores);
    } catch (error) {
      console.error("Erro ao limpar filtros:", error);
    }
  }
  function handleRefresh() {
    setRefreshing(true);
    setBuscaServico("");
    setRegiao("");
    setIdioma("");
    setTipoAtendimento("");
    carregarPrestadores();
  }
  function handleVerPerfil(idProfissional: string) {
    router.push({
      pathname: "/perfilProfissional",
      params: { idUsuario: idProfissional }
    });
  }

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0b51c5" />
        <Text style={{ marginTop: 10, color: "#64748b" }}>{t('feed.buscando_prestadores')}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.select({ ios: "padding", android: undefined })}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            Alert.alert(
              t("biometria.sair"),
              t("feed.alertas.confirmar_sair"),
              [
                {
                  text: t("biometria.cancelar"),
                  style: "cancel",
                },
                {
                  text: t("biometria.sair"),
                  style: "destructive",
                  onPress: bloquearESair,
                },
              ]
            );
          }}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={24} color="#000" />
        </Pressable>
        <Text style={styles.headerTitle}>{t('feed.header_titulo')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={["#0b51c5"]} />
        }
      >
        <View style={styles.searchForm}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/telaHome.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          <View style={styles.dropdownContainer}>
            <Feather name="search" size={22} color="#2c72a8" style={styles.dropdownIconAbsoluto} />
            <Dropdown
              style={styles.dropdownEstiloNovo}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              maxHeight={280}
              data={listaAreasAtuacao}
              search={false}
              labelField="label"
              valueField="value"
              placeholder={t('feed.placeholder_servico')}
              value={buscaServico}
              onChange={item => setBuscaServico(item.value)}
              containerStyle={styles.caixaSuspensaCustomizada}
              dropdownPosition="bottom"
            />
          </View>

          <View style={styles.dropdownContainer}>
            <Feather name="map-pin" size={22} color="#2c72a8" style={styles.dropdownIcon} />
            <TextInput
              style={styles.dropdown}
              placeholder={t('feed.placeholder_zona')}
              placeholderTextColor="#94a3b8"
              value={regiao}
              onChangeText={(txt) => setRegiao(txt)}
              autoCapitalize="words"
            />
          </View>

          <View style={styles.dropdownContainer}>
            <Feather name="globe" size={22} color="#2c72a8" style={styles.dropdownIconAbsoluto} />
            <Dropdown
              style={styles.dropdownEstiloNovo}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              maxHeight={280}
              data={listaIdiomas}
              labelField="label"
              valueField="value"
              placeholder={t('feed.placeholder_idioma')}
              value={idioma}
              onChange={item => setIdioma(item.value)}
              containerStyle={styles.caixaSuspensaCustomizada}
              dropdownPosition="bottom"
            />
          </View>

          <View style={styles.dropdownContainer}>
            <Feather name="tool" size={22} color="#2c72a8" style={styles.dropdownIconAbsoluto} />
            <Dropdown
              style={styles.dropdownEstiloNovo}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              data={[
                { label: t('feed.filtros_busca.domicilio', { defaultValue: "Domicílio" }), value: "domicilio" },
                { label: t('feed.filtros_busca.estabelecimento', { defaultValue: "Estabelecimento" }), value: "estabelecimento" },
                { label: t('feed.filtros_busca.ambos', { defaultValue: "Ambos" }), value: "ambos" },
              ]}
              maxHeight={200}
              labelField="label"
              valueField="value"
              placeholder={t('feed.placeholder_atendimento')}
              value={tipoAtendimento}
              onChange={item => {
                setTipoAtendimento(item.value);
              }}
              containerStyle={styles.caixaSuspensaCustomizada}
              dropdownPosition="bottom"
            />
          </View>

          <Pressable style={styles.buttonLimpar} onPress={handleLimparFiltros}>
            <Text style={styles.buttonLimparText}>{t('feed.limpar_filtros_btn')}</Text>
          </Pressable>

          <Pressable style={styles.buttonBuscar} onPress={handleBuscar}>
            <Text style={styles.buttonText}>{t('feed.buscar_btn')}</Text>
          </Pressable>
        </View>

        <View style={styles.resultsHeader}>
          <Text style={styles.resultsTitle}>{t('feed.resultados_titulo')}</Text>
          <View style={styles.lineDivider} />
        </View>

        <View style={styles.listContainer}>
          {prestadoresFiltrados.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Feather name="alert-circle" size={40} color="#94a3b8" />
              <Text style={styles.emptyText}>{t('feed.nenhum_prestador')}</Text>
            </View>
          ) : (
            prestadoresFiltrados.map((item) => (
              <Pressable
                key={item.id}
                style={styles.card}
                onPress={() => handleVerPerfil(item.id)}
              >
                <Image
                  source={{ uri: item.logo_url || "https://unsplash.com" }}
                  style={styles.cardAvatar}
                />
                <View style={styles.cardInfo}>
                  <Text style={styles.cardName}>{item.nome_empresa || item.nome}</Text>
                  <Text style={styles.cardCategory}>{traduzirArea(item.area_atuacao)}</Text>
                  <Text style={styles.cardLocation} numberOfLines={1}>{item.endereco}</Text>
                  <Text style={styles.cardBadge}>
                    {item.tipo_atendimento === "domicilio" ? t("feed.filtros_busca.domicilio") : item.tipo_atendimento === "estabelecimento" ? t("feed.filtros_busca.estabelecimento") : t("feed.filtros_busca.ambos")}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fdfdfd",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fdfdfd",
  },
  header: {
    backgroundColor: "#fff",
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#222739",
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  searchForm: {
    padding: 24,
    gap: 6,
  },
  logoContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  logoImage: {
    width: "100%",
    height: 90,
  },
  dropdownContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: "#2c72a8",
    borderRadius: 8,
    backgroundColor: "#fff",
    height: 55,
    paddingHorizontal: 12,
    width: "100%",
    position: "relative",
    marginBottom: 12,
  },
  dropdownEstiloNovo: {
    width: "100%",
    height: 48,
    borderRadius: 8,
    paddingLeft: 36,
    paddingRight: 10,
  },
  dropdownIconAbsoluto: {
    position: "absolute",
    left: 12,
    top: 16,
  },
  caixaSuspensaCustomizada: {
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderColor: "#2c72a8",
    borderRadius: 8,
    marginTop: 2,
    backgroundColor: "#fff",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    position: "relative",
  },
  buttonLimpar: {
    backgroundColor: "#2c72a8",
    height: 52,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  buttonLimparText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  dropdownIcon: {
    marginRight: 10,
  },
  dropdown: {
    flex: 1,
    height: "100%",
    fontSize: 16,
  },
  placeholderStyle: {
    fontSize: 16,
    color: "#94a3b8",
  },
  selectedTextStyle: {
    fontSize: 16,
    color: "#334155",
    fontWeight: "500",
  },
  buttonBuscar: {
    backgroundColor: "#2c72a8",
    height: 52,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    marginVertical: 10,
    gap: 12,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
  },
  lineDivider: {
    flex: 1,
    height: 1,
    backgroundColor: "#cbd5e1",
  },
  listContainer: {
    paddingHorizontal: 24,
    gap: 16,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 4,
    elevation: 1,
  },
  cardAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#f1f5f9",
  },
  cardInfo: {
    flex: 1,
    marginLeft: 16,
    gap: 4,
  },
  cardName: {
    fontSize: 17,
    fontWeight: "600",
    color: "#1e293b",
  },
  cardCategory: {
    fontSize: 14,
    color: "#2c72a8",
    fontWeight: "500",
  },
  cardLocation: {
    fontSize: 12,
    color: "#64748b",
  },
  cardBadge: {
    fontSize: 11,
    color: "#475569",
    backgroundColor: "#f1f5f9",
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginTop: 2,
    fontWeight: "500",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 30,
    gap: 7,
  },
  emptyText: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
    borderRadius: 6
  }
});
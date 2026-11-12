import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, Platform, StyleSheet, Text, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import i18n from "../i18n";

const saudaçoes = [
  { texto: "Willkommen", lang: "de" },
  { texto: "Welcome", lang: "en" },
  { texto: "Bienvenido", lang: "es" },
  { texto: "Bienvenue", lang: "fr" },
  { texto: "स्वागत", lang: "hi" },
  { texto: "Benvenuto", lang: "it" },
  { texto: "欢迎", lang: "zh" },
  { texto: "Bun venit", lang: "ro" },
  { texto: "Bem-vindo", lang: "pt" },
  { texto: "Добро пожаловать", lang: "ru" },
  { texto: "Ласкаво просимо", lang: "uk" },
  { texto: "خوش آمدید", lang: "ur" },
];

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

export default function TelaInicialBoasVindas() {
  const router = useRouter();
  const [indice, setIndice] = useState(0);
  const fadeAnim = useState(new Animated.Value(1))[0];
  const [idiomaEscolhido, setIdiomaEscolhido] = useState<string | undefined>(undefined);

  useEffect(() => {
    const verificarIdiomaExistente = async () => {
      try {
        const guardado = await AsyncStorage.getItem("user-language");
        if (guardado) {
          await i18n.changeLanguage(guardado);
        } else {
          await i18n.changeLanguage("en");
        }
      } catch (e) {
        console.error("Erro ao carregar idioma salvo", e);
      }
    };
    verificarIdiomaExistente();
  }, []);

  useEffect(() => {
    const intervalo = setInterval(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        setIndice((prev) => (prev + 1) % saudaçoes.length);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      });
    }, 2500);

    return () => clearInterval(intervalo);
  }, [fadeAnim]);

  const handleSelecionarIdioma = async (lang: string) => {
    setIdiomaEscolhido(lang);
    try {
      await AsyncStorage.setItem("user-language", lang);
      await i18n.changeLanguage(lang);
    } catch (e) {
      console.error("Erro ao salvar idioma:", e);
    }

    setTimeout(() => {
      router.replace("/landing");
    }, 600);
  };

  const renderItemDaLista = (item: any) => {
    const estaSelecionado = item.value === idiomaEscolhido;
    return (
      <View style={[
        styles.itemCustomizado,
        estaSelecionado && { backgroundColor: "rgba(255, 255, 255, 0.4)" }
      ]}>
        <Text style={styles.itemTextoCustomizado}>{item.label}</Text>
      </View>
    );
  };

  return (
    <LinearGradient colors={["#2c72a8", "#0b51c5"]} style={styles.container}>

      <View style={styles.content}>
        <Animated.Text style={[styles.textBoasVindas, { opacity: fadeAnim }]}>
          {saudaçoes[indice].texto}
        </Animated.Text>
        <Text style={styles.subtitle}>ConectaPro</Text>
      </View>

      <View style={styles.bottomSection}>
        <View style={styles.dropdownContainer}>
          <Dropdown
            style={styles.dropdownEstiloNovo}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            containerStyle={styles.caixaSuspensaCustomizada}
            data={listaIdiomas}
            maxHeight={240}
            labelField="label"
            valueField="value"
            placeholder="Select your language"
            value={idiomaEscolhido || null}
            onChange={(item) => handleSelecionarIdioma(item.value)}
            dropdownPosition="bottom"
            renderItem={renderItemDaLista}
          />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -140,
  },
  textBoasVindas: {
    fontSize: 44,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: -1,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.75)",
    marginTop: 12,
    fontWeight: "500",
    letterSpacing: 1,
  },
  bottomSection: {
    width: "100%",
    gap: 12,
    marginBottom: 200,
    alignItems: "center",
  },
  dropdownContainer: {
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
    height: 42,
    width: 240,
    overflow: "hidden",
  },
  dropdownEstiloNovo: {
    width: 200,
    height: 46,
  },
  placeholderStyle: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.85)",
    textAlign: "center",
    width: "100%",
  },
  selectedTextStyle: {
    fontSize: 16,
    color: "#ffffff",
    fontWeight: "600",
    textAlign: "center",
  },
  caixaSuspensaCustomizada: {
    borderRadius: 12,
    marginBottom: 4,
    backgroundColor: "rgba(255, 255, 255, 0.45)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    elevation: 0,
    shadowColor: "transparent",
    overflow: "hidden",
    width: 220,
    left: 70,
  },
  itemCustomizado: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: "transparent",
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(255, 255, 255, 0.2)",
  },
  itemTextoCustomizado: {
    color: "#1e293b",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
});
import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { SafeAreaView } from "react-native-safe-area-context";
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
  const [listaAberta, setListaAberta] = useState(false);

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
    setListaAberta(false);
    try {
      await AsyncStorage.setItem("user-language", lang);
      await i18n.changeLanguage(lang);
    } catch (e) {
      console.error("Erro ao salvar idioma:", e);
    }

    setTimeout(() => {
      router.replace("/landing");
    }, 400);
  };

  const labelIdiomaAtual =
    listaIdiomas.find((item) => item.value === idiomaEscolhido)?.label ||
    "Select your language";

  return (
    <>
      <StatusBar style="light" />
      <LinearGradient colors={["#2c72a8", "#0b51c5"]} style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>

          <View style={styles.topSection}>
            <Animated.Text style={[styles.textBoasVindas, { opacity: fadeAnim }]}>
              {saudaçoes[indice].texto}
            </Animated.Text>
            <Text style={styles.subtitle}>ConectaPro</Text>
          </View>

          <View style={styles.bottomSection}>
            <View style={styles.dropdownWrapper}>
              <Pressable
                style={styles.botaoIdioma}
                onPress={() => setListaAberta(!listaAberta)}
              >
                <Text style={styles.textoBotao}>{labelIdiomaAtual}</Text>
                <Feather
                  name={listaAberta ? "chevron-up" : "chevron-down"}
                  size={18}
                  color="rgba(255, 255, 255, 0.85)"
                  style={{ marginLeft: 8 }}
                />
              </Pressable>

              {listaAberta && (
                <View style={styles.caixaLista}>
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    nestedScrollEnabled={true}
                    style={styles.scrollLista}
                  >
                    {listaIdiomas.map((item) => {
                      const estaSelecionado = item.value === idiomaEscolhido;
                      return (
                        <Pressable
                          key={item.value}
                          style={[
                            styles.itemLista,
                            estaSelecionado && styles.itemListaSelecionado,
                          ]}
                          onPress={() => handleSelecionarIdioma(item.value)}
                        >
                          <Text
                            style={[
                              styles.textoItem,
                              estaSelecionado && styles.textoItemSelecionado,
                            ]}
                          >
                            {item.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              )}
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 24,
  },
  topSection: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 48,
  },
  textBoasVindas: {
    fontSize: 42,
    fontWeight: "700",
    color: "#fff",
    letterSpacing: -1,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    color: "rgba(255, 255, 255, 0.75)",
    marginTop: 10,
    fontWeight: "500",
    letterSpacing: 1,
  },
  bottomSection: {
    flex: 1.2,
    alignItems: "center",
    justifyContent: "flex-start",
  },
  dropdownWrapper: {
    width: "80%",
    maxWidth: 260,
    alignItems: "center",
  },
  botaoIdioma: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
    height: 46,
    width: "100%",
    paddingHorizontal: 16,
  },
  textoBotao: {
    fontSize: 15,
    color: "#ffffff",
    fontWeight: "600",
  },
  caixaLista: {
    width: "100%",
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
    overflow: "hidden",
  },
  scrollLista: {
    maxHeight: 200,
  },
  itemLista: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "rgba(0, 0, 0, 0.08)",
  },
  itemListaSelecionado: {
    backgroundColor: "rgba(255, 255, 255, 0.6)",
  },
  textoItem: {
    color: "#1e293b",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
  },
  textoItemSelecionado: {
    color: "#0b51c5",
    fontWeight: "700",
  },
});
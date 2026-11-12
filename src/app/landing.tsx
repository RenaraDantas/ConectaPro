import React, { useEffect, useState, useRef } from "react";
import { Feather } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { useTranslation } from 'react-i18next';
import { Image, KeyboardAvoidingView, Platform, Pressable, Animated, ScrollView, StyleSheet, Text, View } from "react-native";

export default function TelaEntradaCadastro() {
  const { t } = useTranslation();
  
  const textoCompleto = t('landing.frase_animada');
  const [textoAnimado, setTextoAnimado] = useState("");
  
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let index = 0;
    setTextoAnimado("");

    const timer = setInterval(() => {
      if (index <= textoCompleto.length) {
        setTextoAnimado(textoCompleto.slice(0, index));
        index++;
      } else {
        clearInterval(timer);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
      }
    }, 55);

    return () => clearInterval(timer);
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.select({ ios: "padding", android: "height" })}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Image
            source={require("../assets/Landing.png")}
            style={styles.logoLanding}
            resizeMode="contain"
          />

          <View style={styles.animacaoContainer}>
            <Text style={styles.textoAnimadoEstilo}>
              {textoAnimado}
              <Text style={styles.cursor}></Text>
            </Text>
          </View>

          <View style={styles.headerSection}>
            <Text style={styles.subtitle}>
              {t('landing.escolha_conta')}
            </Text>
          </View>

          <View style={styles.buttonContainer}>

            <Pressable
              style={styles.optionButton}
              onPress={() => router.push("/cadastroUser")}
            >
              <View style={styles.iconCircle}>
                <Feather name="user" size={24} color="#0b51c5" />
              </View>
              <View style={styles.textSection}>
                <Text style={styles.buttonTitle}>
                  {t('landing.buscar_profissionais')}
                </Text>
                <Text style={styles.buttonDescription}>
                  {t('landing.desc_buscar')}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color="#94a3b8" />
            </Pressable>

            <Pressable
              style={styles.optionButton}
              onPress={() => router.push("/cadastroProf")}
            >
              <View style={[styles.iconCircle, { backgroundColor: "#eff6ff" }]}>
                <Feather name="briefcase" size={24} color="#0b51c5" />
              </View>
              <View style={styles.textSection}>
                <Text style={styles.buttonTitle}>
                  {t('landing.cadastrar_negocio')}
                </Text>
                <Text style={styles.buttonDescription}>
                  {t('landing.desc_cadastrar')}
                </Text>
              </View>

              <Feather name="chevron-right" size={18} color="#94a3b8" />
            </Pressable>
            <Text style={styles.footerText}>
              {t('landing.ja_tem_conta')}
              <Link href="/login" style={styles.footerLink}>
                {t('landing.entre_aqui')}
              </Link>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 24,
    justifyContent: "flex-start",
    paddingTop: 10,
  },
  logoLanding: {
    width: 330,          
    height: 330,         
    alignSelf: "center", 
    marginTop: 20,       
    marginBottom: 5,    
  },
  animacaoContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: 50, 
    marginTop: -55,
    marginBottom: 45,
  },
  textoAnimadoEstilo: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0b51c5",       
    textAlign: "center",
    letterSpacing: 0.2,
  },
  cursor: {
    color: "#2c72a8",
    fontWeight: "bold",
  },
  contentWrapper: {
    width: "100%",
  },
  headerSection: {
    alignItems: "center",
    marginBottom: 28
  },
  subtitle: {
    fontSize: 17,
    color: "#64748b",
    marginTop: 10,
    width: "100%",
    textAlign: "center",
    paddingHorizontal: 20,
    
  },  
  buttonContainer: {
    gap: 16
  },
  optionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 24,
    backgroundColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center"
  },
  textSection: {
    flex: 1,
    marginLeft: 16,
    paddingRight: 8
  },
  buttonTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b"
  },
  buttonDescription: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2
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
});

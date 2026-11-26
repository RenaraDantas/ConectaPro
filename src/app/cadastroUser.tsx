import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import { Link, router } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CountryPicker, { Country, CountryCode, getCountryName } from "react-native-country-picker-modal";
import { Button } from "../components/button";
import { Input } from "../components/input";
import { PrivacyNotice, PrivacyNoticeLink } from "../components/privacyNotice";
import { PRIVACY_NOTICE_LANGUAGE, PRIVACY_NOTICE_VERSION } from "../utils/privacyNotice";
import { supabase } from "../services/supabase";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Cadastro() {
  const { i18n, t } = useTranslation();

  const getCountryPickerLanguage = () => {
    const lang = Array.isArray(i18n.language)
      ? i18n.language[0]?.split('-')[0]
      : i18n.language?.split('-')[0];

    switch (lang) {
      case 'pt': return 'por';
      case 'de': return 'deu';
      case 'es': return 'spa';
      case 'fr': return 'fra';
      case 'it': return 'ita';
      case 'zh': return 'zho';
      case 'ru': return 'rus';
      case 'ur': return 'urd';
      case 'en': return 'common';
      case 'hi': return 'common';
      case 'ro': return 'common';
      case 'uk': return 'common';
      default: return 'common';
    }
  };

  const currentLanguage = getCountryPickerLanguage();

  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [endereco, setEndereco] = useState("");

  const [telCountryCode, setTelCountryCode] = useState<CountryCode>("BR");
  const [callingCode, setCallingCode] = useState<string | null>("44");
  const [telVisible, setTelVisible] = useState(false);

  const [nacionalidade, setNacionalidade] = useState("");
  const [nacCountryCode, setNacCountryCode] = useState<CountryCode>("BR");
  const [nacVisible, setNacVisible] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loadingLocation, setLoadingLocation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [avisoVisivel, setAvisoVisivel] = useState(false);
  const cadastroEmCurso = useRef(false);

  async function handleBuscarLocalizacao() {
    if (endereco.trim() !== "") return;

    setLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          t('cadastro_user.alertas.permissao_necessaria'),
          t('cadastro_user.alertas.permissao_gps_desc'));
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude, longitude } = currentLocation.coords;
      const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });

      if (reverseGeocode && reverseGeocode.length > 0) {
        const place = reverseGeocode[0];
        const rua = place.street ? `${place.street}` : "";
        const numero = place.streetNumber ? `, ${place.streetNumber}` : "";
        const cidade = place.subregion || place.city || "";

        const enderecoFormatado = `${rua}${numero} (${cidade})`.trim();
        setEndereco(enderecoFormatado);
      }
    } catch (error) {
      Alert.alert(
        t('cadastro_user.alertas.aviso'),
        t('cadastro_user.alertas.erro_gps'));
    } finally {
      setLoadingLocation(false);
    }
  }

  const onSelectTelefone = (country: Country) => {
    setTelCountryCode(country.cca2);
    if (country.callingCode && country.callingCode.length > 0) {
      setCallingCode(country.callingCode[0]);
    }
  };

  const onSelectNacionalidade = async (country: Country) => {
    setNacCountryCode(country.cca2);

    const localizedName = await getCountryName(country.cca2, currentLanguage);

    setNacionalidade(localizedName || String(country.name));
    setNacVisible(false);
  };

  function handleSignUp() {
    if (cadastroEmCurso.current) return;

    if (!nome.trim()) {
      return Alert.alert(t('cadastro_user.alertas.campo_obrigatorio'),
        t('cadastro_user.alertas.preencha_nome'));
    }
    if (!callingCode || !telefone.trim()) {
      return Alert.alert(t('cadastro_user.alertas.campo_obrigatorio'),
        t('cadastro_user.alertas.preencha_telefone'));
    }
    if (!email.trim()) {
      return Alert.alert(t('cadastro_user.alertas.campo_obrigatorio'),
        t('cadastro_user.alertas.preencha_email'));
    }
    if (!password || !confirmPassword) {
      return Alert.alert(t('cadastro_user.alertas.campo_obrigatorio'),
        t('cadastro_user.alertas.preencha_senhas'));
    }
    if (password.length < 6) {
      return Alert.alert(t('cadastro_user.alertas.senha_fraca'),
        t('cadastro_user.alertas.senha_minima'));
    }
    if (password !== confirmPassword) {
      return Alert.alert(t('cadastro_user.alertas.erro_senhas'),
        t('cadastro_user.alertas.senhas_incoerentes'));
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
      if (!uuidUsuario) {
        throw new Error(t('cadastro_user.alertas.erro_credenciais'));
      }

      const telefoneCompleto = callingCode ? `+${callingCode} ${telefone}` : telefone;

      const { error: dbError } = await supabase
        .from("usuarios")
        .insert([
          {
            id: uuidUsuario,
            nome: nome.trim(),
            email: email.trim(),
            telefone: telefoneCompleto,
          }
        ]);

      if (dbError) {
        throw new Error(`${t('cadastro_user.alertas.erro_tabela')} ${dbError.message} (Código: ${dbError.code})`);
      }

      router.replace({
        pathname: "/(tabs)/feed",
        params: { solicitarBiometria: "true" },
      });

    } catch (error: any) {

      const mensagemErro = error?.message || "";
      const isJaRegistado = mensagemErro.includes("already registered") || error?.status === 422;

      if (isJaRegistado) {
        Alert.alert(
          t('cadastro_user.alertas.conta_existente'),
          t('cadastro_user.alertas.email_associado')
        );
      } else {
        Alert.alert(t('cadastro_user.alertas.erro_cadastrar'), t('cadastro_user.alertas.erro_tente_tarde'));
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
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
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

          <Text style={styles.title}>{t('cadastro_user.titulo')}</Text>
          <Text style={styles.subtittle}>
            {t('cadastro_user.subtitulo')}
          </Text>

          <PrivacyNoticeLink />

          <View style={styles.form}>
            <Input icon="user" placeholder={t('cadastro_user.nome_completo')} onChangeText={setNome} value={nome} />

            <Input
              placeholder={t('cadastro_user.telefone')}
              keyboardType="numeric"
              onChangeText={setTelefone}
              value={telefone}
              onFocus={() => {
                if (!callingCode) setTelVisible(true);
              }}
              leftComponent={
                <View style={styles.countryPickerContainer}>
                  <Feather name="phone" size={22} color="#2c72a8" style={styles.defaultIcon} />

                  <CountryPicker
                    key={`tel-${currentLanguage}`}
                    countryCode={telCountryCode}
                    withFilter
                    withFlag={false}
                    withCallingCode
                    onSelect={onSelectTelefone}
                    visible={telVisible}
                    translation={currentLanguage}
                    onClose={() => setTelVisible(false)}
                    containerButtonStyle={{ display: "none" }}
                  />

                  {callingCode && (
                    <>
                      <Pressable onPress={() => setTelVisible(true)}>
                        <Text style={styles.callingCodeText}>+{callingCode}</Text>
                      </Pressable>
                      <View style={styles.divider} />
                    </>
                  )}
                </View>
              }
            />

            <Input icon="mail" placeholder={t('cadastro_user.email')}
              keyboardType="email-address"
              onChangeText={setEmail}
              value={email}
              autoCapitalize="none" />

            <Pressable onPress={() => setNacVisible(true)}>
              <View pointerEvents="none">
                <Input
                  icon="globe"
                  placeholder={t('cadastro_user.nacionalidade')}
                  value={nacionalidade}
                  editable={false}
                />
              </View>
              <CountryPicker
                key={`nac-${currentLanguage}`}
                countryCode={nacCountryCode}
                withFilter
                withFlag={false}
                onSelect={onSelectNacionalidade}
                visible={nacVisible}
                translation={currentLanguage}
                onClose={() => setNacVisible(false)}
                containerButtonStyle={{ display: "none" }}
              />
            </Pressable>

            <Input
              icon="map-pin"
              placeholder={loadingLocation ? t('cadastro_user.buscando_localizacao') : t('cadastro_user.endereco')}
              onChangeText={setEndereco}
              value={endereco}
              onFocus={handleBuscarLocalizacao}
              editable={!loadingLocation}
            />

            <Input icon="lock" placeholder={t('cadastro_user.criar_senha')} secureTextEntry onChangeText={setPassword} value={password} autoCapitalize="none" />

            <Input icon="lock" placeholder={t('cadastro_user.confirmar_senha')} secureTextEntry onChangeText={setConfirmPassword} value={confirmPassword} autoCapitalize="none" />

            <Button label={loading ? t('cadastro_user.criando_conta') : t('cadastro_user.criar_conta_btn')} onPress={handleSignUp} disabled={loading} />
          </View>

          <Text style={styles.footerText}>
            {t('cadastro_user.ja_tem_conta')}{" "}
            <Link href="/login" style={styles.footerLink}>
              {t('cadastro_user.entre_aqui')}
            </Link>
          </Text>
        </ScrollView>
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
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  logoCadastro: {
    width: 330,
    height: 150,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 14,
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
  countryPickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
  },
  defaultIcon: {
    marginRight: 6,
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
  form: {
    marginTop: 5,
    gap: 15,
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
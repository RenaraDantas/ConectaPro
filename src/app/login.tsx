import { Link, router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { Button } from "../components/button";
import { Input } from "../components/input";
import { supabase } from "../services/supabase";

export default function Index() {

  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn() {
    if (!email.trim() || !password.trim()) {
      return Alert.alert(
        t('login.alertas.erro'),
        t('login.alertas.preencha_campos')
      );
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) throw error;

      const uuidUsuario = data?.user?.id;
      if (!uuidUsuario) throw new Error(t('login.alertas.usuario_nao_encontrado'));

      const { data: profissionalData } = await supabase
        .from("profissionais")
        .select("id")
        .eq("id", uuidUsuario)
        .maybeSingle();

      if (profissionalData) {
        // CORREÇÃO: Remove os params gigantes e limpa a rota de acesso
        return router.replace("/perfilProfissional" as any);
      }

      const { data: usuarioData } = await supabase
        .from("usuarios")
        .select("id")
        .eq("id", uuidUsuario)
        .maybeSingle();

      if (usuarioData) {
        return router.replace("/(tabs)/feed" as any);
      }

      return router.replace("/(tabs)/feed" as any);

    } catch (error: any) {
      console.error("Erro capturado no login:", error.message);

      if (error.message === "Invalid login credentials" || error.status === 400) {
        Alert.alert(
          t('login.alertas.falha_entrar'),
          t('login.alertas.credenciais_incorretas')
        );
      } else {
        Alert.alert(
          t('login.alertas.erro'),
          error.message || t('login.alertas.erro_inesperado')
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    if (!email.trim()) {
      return Alert.alert(
        t('login.alertas.atencao', { defaultValue: 'Atenção' }),
        t('login.alertas.digite_email_recuperacao', { 
          defaultValue: 'Por favor, preencha o campo de e-mail acima para enviarmos o código de recuperação.' 
        })
      );
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());

      if (error) throw error;

      Alert.alert(
        t('login.alertas.email_enviado', { defaultValue: 'Código Enviado' }),
        t('login.alertas.verifique_caixa_entrada', { 
          defaultValue: 'Enviámos um código de 6 dígitos para o seu e-mail. Verifique a caixa de entrada e o spam.' 
        }),
        [
          {
            text: "OK",
            onPress: () => router.push({
              pathname: "/novaSenha",
              params: { email: email.trim() }
            } as any)
          }
        ]
      );
    } catch (error: any) {
      Alert.alert(
        t('login.alertas.erro', { defaultValue: 'Erro' }),
        error.message || t('login.alertas.erro_recuperar', { defaultValue: 'Não foi possível enviar o código de recuperação.' })
      );
    } finally {
      setLoading(false);
    }
  }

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
            style={styles.illustration}
          />

          <Text style={styles.title}> {t('login.entrar')} </Text>
          <Text style={styles.subtittle}>
            {t('login.acesse_conta')}
          </Text>

          <View style={styles.form}>
            <Input
              icon="mail"
              placeholder={t('login.email')}
              keyboardType="email-address"
              onChangeText={setEmail}
              value={email}
              autoCapitalize="none"
              editable={!loading}
            />

            <Input
              icon="lock"
              placeholder={t('login.senha')}
              secureTextEntry
              onChangeText={setPassword}
              value={password}
              autoCapitalize="none"
              editable={!loading}
            />

            

            <Button
              label={loading ? t('login.verificando') : t('login.entrar')}
              onPress={handleSignIn}
              disabled={loading}
            />
          </View>

          <Text style={styles.footerText}>
            {t('login.nao_tem_conta')}{" "}
            <Link href="/landing" style={styles.footerLink}>
              {t('login.retornar')}
            </Link>
          </Text>

          <TouchableOpacity 
              onPress={handleResetPassword} 
              disabled={loading}
              style={styles.forgotPasswordContainer}
            >
              <Text style={styles.forgotPasswordText}>
                {t('login.esqueceu_senha', { defaultValue: 'Esqueci-me da palavra-passe' })}
              </Text>
            </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fdfdfd",
    padding: 32,
  },
  illustration: {
    width: "100%",
    height: 300,
    resizeMode: "contain",
    marginTop: 22,
    alignSelf: "center"
  },
  title: {
    textAlign: "center",
    fontSize: 32,
    fontWeight: "700",
    color: "#1e293b",
  },
  subtittle: {
    textAlign: "center",
    fontSize: 16,
    color: "#585860",
    marginTop: 4,
  },
  form: {
    marginTop: 15,
    gap: 25,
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
    forgotPasswordContainer: {
    alignSelf: "center",
    marginTop: 16,
    //marginBottom: 4,
  },
  forgotPasswordText: {
    color: "#2c72a8",
    fontSize: 14,
    fontWeight: "600",
  },

});
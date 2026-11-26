import { Link, router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Image, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/button";
import { Input } from "../components/input";
import {
  autenticarComBiometria,
  guardarAcessoGuardado,
  guardarPreferenciaBiometrica,
  guardarUltimoUtilizador,
  obterBloqueioManual,
  obterPreferenciaBiometrica,
  obterUltimoUtilizador,
  removerBloqueioManual,
  removerPerfilEncerrado,
  verificarBiometria,
  verificarPreferenciaBiometricaDefinida
} from "../services/biometriaService";
import { supabase, confirmarLoginComSenha } from "../services/supabase";

export default function Index() {

  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const biometriaJaSolicitada = useRef(false);

  useEffect(() => {
    async function recuperarEmailGuardado() {
      try {
        const emailGuardado = await SecureStore.getItemAsync(
          "conectapro_email_guardado"
        );
        if (emailGuardado) {
          setEmail(emailGuardado);
        }
      } catch (error) {
        console.error(
          "Erro ao recuperar email guardado:",
          error
        );
      }
    }

    recuperarEmailGuardado();
  }, []);

  async function testarAutenticacaoBiometrica() {
    try {
      const bloqueioGuardado = await obterBloqueioManual();

      if (!bloqueioGuardado) {
        Alert.alert(
          t("biometria.indisponivel"),
          t("biometria.entrar_senha")
        );
        return;
      }

      if (bloqueioGuardado) {
        const { data: { session } } = await supabase.auth.getSession();

        if (!session?.user) {
          Alert.alert(
            t("login.alertas.erro"),
            t("biometria.entrar_senha")
          );
          return;
        }
        const ultimoUtilizador = await obterUltimoUtilizador();

        const emailDaSessao = session.user.email?.trim().toLowerCase();
        const emailIntroduzido = email.trim().toLowerCase();

        if (!emailDaSessao || emailDaSessao !== emailIntroduzido) {
          Alert.alert(
            t("biometria.conta_diferente"),
            t("biometria.entrar_senha")
          );
          return;
        }

        if (!ultimoUtilizador || session.user.id !== ultimoUtilizador) {
          Alert.alert(
            t("biometria.conta_diferente"),
            t("biometria.entrar_senha")
          );
          return;
        }
      }
      const disponivel = await verificarBiometria();

      if (!disponivel.disponivel) {
        Alert.alert(
        t("biometria.indisponivel"),
        t("biometria.configurar")
      );
      return;
      }

      router.setParams({
        desbloquearComBiometria: "true",
      });
    } catch (error) {
      console.error("Erro na autenticação biométrica:", error);
      Alert.alert(t("login.alertas.erro"), t("biometria.falha"));
    }
  }


async function oferecerAtivacaoBiometrica(
  usuarioId: string
) {
  try {
    const preferenciaJaDefinida =
  await verificarPreferenciaBiometricaDefinida(usuarioId);

if (preferenciaJaDefinida) return;

    const disponibilidade = await verificarBiometria();

    if (!disponibilidade.disponivel) return;

    Alert.alert(
      t("biometria.ativar_pergunta"),
      t("biometria.ativar_descricao"),
      [
        {
          text: t("biometria.agora_nao"),
          style: "cancel",
          onPress: async () => {
            try {
              await guardarPreferenciaBiometrica(
                usuarioId,
                false
              );
            } catch (error) {
              console.error(
                "Erro ao guardar a recusa da biometria:",
                error
              );
            }
          },
        },
        {
          text: t("biometria.ativar"),
          onPress: async () => {
            try {
              const autenticado =
                await autenticarComBiometria();

              if (!autenticado) return;

              await guardarPreferenciaBiometrica(usuarioId, true);
              await guardarUltimoUtilizador(usuarioId);
              await guardarAcessoGuardado(usuarioId, true);

              await SecureStore.setItemAsync(
               "conectapro_email_biometria",
                email.trim().toLowerCase()
              );

              await SecureStore.setItemAsync(
                "conectapro_email_guardado",
                email.trim().toLowerCase()
              );
              
              Alert.alert(t("biometria.ativada"));
            } catch (error) {
              console.error(
                "Erro ao ativar biometria:",
                error
              );

              Alert.alert(
                t("login.alertas.erro"),
                t("biometria.falha_ativar")
              );
            }
          },
        },
      ]
    );
  } catch (error) {
    console.error(
      "Erro ao verificar preferência biométrica:",
      error
    );
  }
}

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

      if (!data?.user) {
        throw new Error("Não foi possível confirmar o utilizador.");
      }

      await SecureStore.setItemAsync(
        "conectapro_email_guardado",
        data.user.email?.trim().toLowerCase() || email.trim().toLowerCase()
      );

      await removerBloqueioManual();
      await removerPerfilEncerrado();
      
      confirmarLoginComSenha(data.user.id);

      router.setParams({
        bloquear: undefined,
      });

      const uuidUsuario = data?.user?.id;
      if (!uuidUsuario) throw new Error(t('login.alertas.usuario_nao_encontrado'));
      await oferecerAtivacaoBiometrica(uuidUsuario);

      const biometriaAutorizada =
        await obterPreferenciaBiometrica(uuidUsuario);

      if (biometriaAutorizada) {
        const emailConfirmado =
          data.user.email?.trim().toLowerCase() ||
          email.trim().toLowerCase();

        await guardarUltimoUtilizador(uuidUsuario);

        await SecureStore.setItemAsync(
          "conectapro_email_biometria",
          emailConfirmado
        );

        await SecureStore.setItemAsync(
          "conectapro_email_guardado",
          emailConfirmado
        );
      }

      const { data: profissionalData } = await supabase
        .from("profissionais")
        .select("id")
        .eq("id", uuidUsuario)
        .maybeSingle();

      if (profissionalData) {
        return router.replace("/(tabsProf)/perfilProf" as any);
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
          defaultValue: 'Enviamos um código de 8 dígitos para o seu e-mail.'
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
      console.error("Erro ao solicitar recuperação:", error.code ?? error.status);
      Alert.alert(
        t('login.alertas.erro', { defaultValue: 'Erro' }),
        t("login.alertas.erro_recuperar")
      );
    } finally {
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
                onFocus={async () => {
                  try {
                    if (biometriaJaSolicitada.current) return;

                    const bloqueado = await obterBloqueioManual();
                    const ultimoUtilizador = await obterUltimoUtilizador();

                    if (!bloqueado || !ultimoUtilizador) return;

                    const { data: { session } } = await supabase.auth.getSession();

                    const emailDaSessao = session?.user.email?.trim().toLowerCase();
                    const emailIntroduzido = email.trim().toLowerCase();

                    if (
                      !session ||
                      session.user.id !== ultimoUtilizador ||
                      !emailDaSessao ||
                      emailDaSessao !== emailIntroduzido
                    ) {
                      return;
                    }

                    const preferencia = await obterPreferenciaBiometrica(
                      ultimoUtilizador
                    );

                    if (!preferencia) return;

                  
                    biometriaJaSolicitada.current = true;

                    Keyboard.dismiss();

                    await testarAutenticacaoBiometrica();

                  } catch (error) {
                    console.error("Erro ao verificar biometria:", error);
                  }
                }}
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
    </SafeAreaView>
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
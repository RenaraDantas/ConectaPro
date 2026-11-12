import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "../components/button";
import { Input } from "../components/input";
import { supabase } from "../services/supabase";

export default function NovaSenha() {
  const { t } = useTranslation();
  const { email } = useLocalSearchParams<{ email: string }>();

  const [codigo, setCodigo] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRedefinirComCodigo() {
    if (!email) {
      return Alert.alert("Erro", "E-mail não identificado. Volte à tela de login e tente novamente.");
    }
    if (codigo.trim().length < 6) {
      return Alert.alert(
        t('nova_senha.alertas.aviso', { defaultValue: 'Aviso' }),
        t('nova_senha.alertas.codigo_invalido', { defaultValue: 'Introduza o código de 6 dígitos enviado para o seu e-mail.' })
      );
    }
    if (novaSenha.length < 6) {
      return Alert.alert(
        t('nova_senha.alertas.aviso', { defaultValue: 'Aviso' }),
        t('nova_senha.alertas.minimo_caracteres', { defaultValue: 'A nova palavra-passe deve ter pelo menos 6 caracteres.' })
      );
    }
    if (novaSenha !== confirmarSenha) {
      return Alert.alert(
        t('nova_senha.alertas.erro', { defaultValue: 'Erro' }),
        t('nova_senha.alertas.nao_coincidem', { defaultValue: 'As palavras-passe não coincidem.' })
      );
    }

    try {
      setLoading(true);

      // 1. Valida o código de 6 dígitos e inicia sessão temporária de recuperação
      const { error: otpError } = await supabase.auth.verifyOtp({
        email: String(email).trim(),
        token: codigo.trim(),
        type: 'recovery',
      });

      if (otpError) throw otpError;

      // 2. Define a nova palavra-passe para o utilizador autenticado
      const { error: updateError } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (updateError) throw updateError;

      Alert.alert(
        t('nova_senha.alertas.sucesso', { defaultValue: 'Sucesso' }),
        t('nova_senha.alertas.atualizada', { defaultValue: 'Palavra-passe atualizada com sucesso!' }),
        [{ text: "OK", onPress: () => router.replace("/login" as any) }]
      );
    } catch (error: any) {
      Alert.alert(
        t('nova_senha.alertas.erro', { defaultValue: 'Erro' }),
        error.message || t('nova_senha.alertas.erro_atualizar', { defaultValue: 'Código inválido ou expirado. Tente novamente.' })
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
          <Text style={styles.title}>
            {t('nova_senha.titulo', { defaultValue: 'Redefinir Palavra-passe' })}
          </Text>
          <Text style={styles.subtitle}>
            {t('nova_senha.subtitulo_codigo', { 
              defaultValue: `Introduza o código de 6 dígitos enviado para ${email || 'o seu e-mail'} e defina a nova senha.` 
            })}
          </Text>

          <View style={styles.form}>
            <Input
              icon="key"
              placeholder={t('nova_senha.placeholder_codigo', { defaultValue: 'Código de 6 dígitos' })}
              keyboardType="numeric"
              maxLength={6}
              value={codigo}
              onChangeText={setCodigo}
              editable={!loading}
            />
            <Input
              icon="lock"
              placeholder={t('nova_senha.placeholder_nova', { defaultValue: 'Nova palavra-passe' })}
              secureTextEntry
              value={novaSenha}
              onChangeText={setNovaSenha}
              editable={!loading}
            />
            <Input
              icon="lock"
              placeholder={t('nova_senha.placeholder_confirmar', { defaultValue: 'Confirmar palavra-passe' })}
              secureTextEntry
              value={confirmarSenha}
              onChangeText={setConfirmarSenha}
              editable={!loading}
            />
            <Button
              label={loading ? t('nova_senha.a_guardar', { defaultValue: 'A validar...' }) : t('nova_senha.botao_atualizar', { defaultValue: 'Confirmar e Alterar' })}
              onPress={handleRedefinirComCodigo}
              disabled={loading}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fdfdfd", padding: 32, justifyContent: "center" },
  title: { fontSize: 28, fontWeight: "700", color: "#1e293b", textAlign: "center" },
  subtitle: { fontSize: 15, color: "#64748b", textAlign: "center", marginTop: 8, marginBottom: 24, lineHeight: 22 },
  form: { gap: 18 },
});

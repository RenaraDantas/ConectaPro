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
            return Alert.alert(t("login.alertas.erro"), t("nova_senha.alertas.email_nao_identificado"));
        }
        if (!/^\d{8}$/.test(codigo.trim())) {
            return Alert.alert(
                t("login.alertas.atencao"),
                t('nova_senha.alertas.codigo_invalido', { defaultValue: 'Introduza o código de 8 dígitos enviado para o seu e-mail.' })
            );
        }
        if (novaSenha.length < 6) {
            return Alert.alert(
                t("login.alertas.atencao"),
                t('nova_senha.alertas.minimo_caracteres', { defaultValue: 'A nova palavra-passe deve ter pelo menos 6 caracteres.' })
            );
        }
        if (novaSenha !== confirmarSenha) {
            return Alert.alert(
                t("login.alertas.erro"),
                t('nova_senha.alertas.nao_coincidem', { defaultValue: 'As palavras-passe não coincidem.' })
            );
        }

        let etapa: "codigo" | "senha" = "codigo";

        try {
            setLoading(true);

            const { error: otpError } = await supabase.auth.verifyOtp({
                email: String(email).trim(),
                token: codigo.trim(),
                type: 'recovery',
            });

            if (otpError) throw otpError;

            etapa = "senha";
            const { error: updateError } = await supabase.auth.updateUser({
                password: novaSenha,
            });

            if (updateError) throw updateError;

            Alert.alert(
                t("nova_senha.alertas.atualizada"),
                undefined,
                [{ text: "OK", onPress: () => router.replace("/login" as any) }]
            );
        } catch (error: any) {
            console.error("Erro na recuperação:", error.code ?? error.status);
            Alert.alert(
                t("login.alertas.erro"),
                t(etapa === "codigo" ? "nova_senha.alertas.erro_codigo" : "nova_senha.alertas.erro_atualizar")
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
                        {email && t("nova_senha.subtitulo_codigo", { email })}
                    </Text>

                    <View style={styles.form}>
                        <Input
                            icon="key"
                            placeholder={t('nova_senha.placeholder_codigo', { defaultValue: 'Código de 8 dígitos' })}
                            keyboardType="numeric"
                            maxLength={8}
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
    container: {
        flex: 1,
        backgroundColor: "#fdfdfd",
        padding: 32,
        justifyContent: "center"
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#1e293b",
        textAlign: "center"
    },
    subtitle: {
        fontSize: 15,
        color: "#64748b",
        textAlign: "center",
        marginTop: 8,
        marginBottom: 24,
        lineHeight: 22
    },
    form: {
        gap: 18
    },
});

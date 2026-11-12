import { Feather } from "@expo/vector-icons";
import { decode } from "base64-arraybuffer";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "../../components/button";
import { Input } from "../../components/input";
import { supabase } from "../../services/supabase";
import { useTranslation } from "react-i18next";

export default function PerfilUserUnificado() {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [editando, setEditando] = useState(false);

  const [idUsuario, setIdUsuario] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  const [modalExcluirVisivel, setModalExcluirVisivel] = useState(false);

  async function carregarDadosPerfil() {
    try {
      setLoading(true);
      const { data: sessionData } = await supabase.auth.getSession();
      const uuidLogado = sessionData?.session?.user?.id;

      if (!uuidLogado) {
        Alert.alert(
          t('perfil_user.alertas.erro_titulo'),
          t('perfil_user.alertas.sessao_expirada')
        );
        return router.replace("./landing.tsx");
      }
      setIdUsuario(uuidLogado);

      const { data, error } = await supabase
        .from("usuarios")
        .select("nome, email, telefone, avatar_url")
        .eq("id", uuidLogado)
        .single();

      if (error) throw error;

      if (data) {
        setNome(data.nome || "");
        setEmail(data.email || "");
        setTelefone(data.telefone || "");
        setAvatarUri(data.avatar_url || null);
      }
    } catch (error: any) {
      console.error("Erro ao carregar perfil:", error.message);
      Alert.alert(
        t('perfil_user.alertas.erro_titulo'),
        t('perfil_user.alertas.erro_carregar')
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarDadosPerfil();
  }, []);

  async function escolherFotoPerfil() {
    if (!editando) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        t('perfil_user.alertas.permissao_necessaria'),
        t('perfil_user.alertas.permissao_fotos')
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.6,
    });

    if (!result.canceled) {
      setAvatarUri(result.assets[0].uri);
    }
  }
  async function handleSalvarAlteracoes() {
    if (!nome.trim()) {
      return Alert.alert(
        t('perfil_user.alertas.campo_obrigatorio'),
        t('perfil_user.alertas.nome_vazio')
      );
    }
    try {
      setSalvando(true);
      let urlAvatarFinal = avatarUri;

      if (avatarUri && (avatarUri.startsWith("file://") || avatarUri.startsWith("ph://") || avatarUri.startsWith("content://"))) {

        const base64 = await FileSystem.readAsStringAsync(avatarUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        const nomeArquivo = `${idUsuario}_avatar_${Date.now()}.jpg`;

        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(nomeArquivo, decode(base64), {
            contentType: "image/jpeg",
            upsert: true,
          });

        if (uploadError) {
          console.error("Erro no Storage do Supabase:", uploadError.message);
          throw new Error(`${t('perfil_user.alertas.erro_foto_upload')} ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage
          .from("avatars")
          .getPublicUrl(nomeArquivo);
        urlAvatarFinal = urlData.publicUrl;
      }

      const { error } = await supabase
        .from("usuarios")
        .update({
          nome: nome.trim(),
          telefone: telefone.trim(),
          avatar_url: urlAvatarFinal,
        })
        .eq("id", idUsuario);
      if (error) throw error;

      setAvatarUri(urlAvatarFinal);

      Alert.alert(
        t('perfil_user.alertas.sucesso_titulo'),
        t('perfil_user.alertas.sucesso_atualizar')
      );
      setEditando(false);
    } catch (error: any) {
      console.error("Erro ao salvar:", error.message || error);
      Alert.alert(
        t('perfil_user.alertas.erro_titulo'),
        error.message || t('perfil_user.alertas.erro_guardar')
      );
    } finally {
      setSalvando(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2c72a8" />
        <Text style={{ marginTop: 10, color: "#64748b" }}>{t('perfil_user.carregando_perfil')}</Text>
      </View>
    );
  }
  const handleExcluirContaDefinitiva = async () => {
    try {
      setLoading(true);
      setModalExcluirVisivel(false);

      const { data: sessionData } = await supabase.auth.getSession();
      const uuidLogado = sessionData?.session?.user?.id;

      if (!uuidLogado) {
        Alert.alert(
          t('perfil_user.alertas.erro_titulo'),
          t('perfil_user.alertas.erro_sessao_utilizador')
        );
        return;
      }

      const { error: errorTabela } = await supabase
        .from("usuarios")
        .delete()
        .eq("id", uuidLogado);

      if (errorTabela) throw errorTabela;

      const { error: errorAuth } = await supabase.rpc("deletar_proprio_usuario");

      if (errorAuth) {
        console.warn("RPC não encontrada, executando apenas logout local:", errorAuth.message);
      }
      await supabase.auth.signOut();

      Alert.alert(
        t('perfil_user.alertas.conta_excluida_titulo'),
        t('perfil_user.alertas.conta_excluida_sucesso'), [
        { text: "OK", onPress: () => router.replace("./landing.tsx") }
      ]);

    } catch (error: any) {
      Alert.alert(
        t('perfil_user.alertas.erro_excluir_titulo')
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0b51c5" />
        <Text style={{ marginTop: 10, color: "#64748b" }}>{t('perfil_user.carregando_dados')}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.select({ ios: "padding", android: undefined })}
    >
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color="#1e293b" />
        </Pressable>
        <Text style={styles.headerTitle}>{editando ? t('perfil_user.editar_perfil') : t('perfil_user.meu_perfil')}</Text>

        <Pressable
          onPress={() => {
            if (editando) {
              carregarDadosPerfil();
              setEditando(false);
            } else {
              setEditando(true);
            }
          }}
          style={styles.toggleButton}
        >
          <Feather name={editando ? "x" : "edit-2"} size={20} color="#2c72a8" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.avatarEditContainer}>
          <Pressable style={styles.avatarPressable} onPress={escolherFotoPerfil} disabled={!editando}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarUserImage} />
            ) : (
              <View style={styles.avatarPlaceholderCircle}>
                <Feather name="user" size={40} color="#64748b" />
              </View>
            )}
            {editando && (
              <View style={styles.cameraIconBadge}>
                <Feather name="camera" size={14} color="#fff" />
              </View>
            )}
          </Pressable>
        </View>

        {!editando && <Text style={styles.welcomeName}>{nome}</Text>}

        <View style={styles.form}>
          <Text style={styles.inputLabel}>{t('perfil_user.nome_completo')}</Text>
          {editando ? (
            <Input icon="user" placeholder={t('perfil_user.placeholder_nome')} value={nome} onChangeText={setNome} />
          ) : (
            <View style={styles.textValueBox}>
              <Feather name="user" size={18} color="#64748b" style={{ marginRight: 10 }} />
              <Text style={styles.textValue}>{nome || t('perfil_user.nao_informado')}</Text>
            </View>
          )}

          <Text style={styles.inputLabel}>{t('perfil_user.telefone')}</Text>
          {editando ? (
            <Input icon="phone" placeholder={t('perfil_user.placeholder_telefone')} keyboardType="numeric" value={telefone} onChangeText={setTelefone} />
          ) : (
            <View style={styles.textValueBox}>
              <Feather name="phone" size={18} color="#64748b" style={{ marginRight: 10 }} />
              <Text style={styles.textValue}>{telefone || t('perfil_user.nao_informado')}</Text>
            </View>
          )}

          <Text style={styles.inputLabel}>{t('perfil_user.email')}</Text>
          <View style={[styles.textValueBox, { backgroundColor: "#f8fafc" }]}>
            <Feather name="mail" size={18} color="#94a3b8" style={{ marginRight: 10 }} />
            <Text style={[styles.textValue, { color: "#64748b" }]}>{email}</Text>
          </View>

          {editando && (
            <View style={{ marginTop: 12 }}>
              <Button
                label={salvando ? t('perfil_user.guardando') : t('perfil_user.salvar_alteracoes')}
                onPress={handleSalvarAlteracoes}
                disabled={salvando}
              />
            </View>
          )}

          {editando && (
            <Pressable
              style={[styles.btnExcluirConta, loading && { opacity: 0.5 }]}
              onPress={() => setModalExcluirVisivel(true)}
              disabled={loading}
            >
              <Feather name="trash-2" size={16} color="#ef4444" />
              <Text style={styles.btnExcluirContaText}>{t('perfil_user.excluir_conta_btn')}</Text>
            </Pressable>
          )}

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

                <Text style={styles.modalConfirmTitle}>{t('perfil_user.modal.titulo')}</Text>

                <Text style={styles.modalConfirmDescription}>
                  {t('perfil_user.modal.descricao_1')}
                  <Text style={{ fontWeight: "700" }}>
                    {t('perfil_user.modal.descricao_destaque')}
                  </Text>
                  {t('perfil_user.modal.descricao_2')}
                </Text>

                <View style={styles.modalConfirmButtonsRow}>
                  <Pressable
                    style={styles.btnConfirmCancelar}
                    onPress={() => setModalExcluirVisivel(false)}
                  >
                    <Text style={styles.btnConfirmCancelarText}>{t('perfil_user.modal.cancelar_btn')}</Text>
                  </Pressable>

                  <Pressable
                    style={styles.btnConfirmExcluir}
                    onPress={handleExcluirContaDefinitiva}
                  >
                    <Text style={styles.btnConfirmExcluirText}>{t('perfil_user.modal.confirmar_btn')}</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </Modal>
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
  toggleButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  avatarEditContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 22,
  },
  avatarPressable: {
    position: "relative",
  },
  avatarPlaceholderCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarUserImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: "#2c72a8",
  },
  cameraIconBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    backgroundColor: "#2c72a8",
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
    elevation: 3,
  },
  welcomeName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1e293b",
    textAlign: "center",
    marginBottom: 19,
  },
  sectionSubtitle: {
    fontSize: 15,
    color: "#64748b",
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 10,
  },
  form: {
    gap: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: -8,
  },
  textValueBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    height: 55,
    paddingHorizontal: 16,
  },
  textValue: {
    fontSize: 16,
    color: "#1e293b",
    fontWeight: "500",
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
});
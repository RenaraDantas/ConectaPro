import { useTranslation } from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack, useGlobalSearchParams, useRouter, useSegments } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, AppState, Button, Modal, Pressable, Text, View } from "react-native";
import i18n from "../i18n";
import {
  autenticarComBiometria,
  biometriaExpirada,
  guardarPreferenciaBiometrica,
  guardarUltimoUtilizador,
  obterBloqueioManual,
  obterPerfilEncerrado,
  obterPreferenciaBiometrica,
  obterUltimoUtilizador,
  registarAutenticacaoBiometrica,
  removerBloqueioManual,
  removerPerfilEncerrado,
  verificarBiometria
} from "../services/biometriaService";
import { ouvirLoginComSenha, supabase } from "../services/supabase";

export default function RootLayout() {
  const { t } = useTranslation();
  const [appPronta, setAppPronta] = useState(false);
  const [falhaSeguranca, setFalhaSeguranca] = useState(false);

  const [recuperandoSessao, setRecuperandoSessao] = useState(false);

  const [sessaoAtiva, setSessaoAtiva] = useState<boolean>(false);
  const [tipoUtilizador, setTipoUtilizador] = useState<"cliente" | "profissional" | "novo" | null>(null);
  const [biometriaAtivada, setBiometriaAtivada] = useState(false);
  const [aplicacaoBloqueada, setAplicacaoBloqueada] = useState(true);

  const [perfilEncerrado, setPerfilEncerrado] = useState(false);
  const [bloqueioManual, setBloqueioManual] = useState(false);

  const acessoPrivadoAutorizado = sessaoAtiva && !perfilEncerrado && !bloqueioManual && (!biometriaAtivada || !aplicacaoBloqueada);

  const [aplicacaoEmPrimeiroPlano, setAplicacaoEmPrimeiroPlano] =
    useState(AppState.currentState === "active");

  const autenticacaoBiometricaEmCurso = useRef(false);
  const desbloqueioManualEmCurso = useRef(false);
  const tentativaBiometricaAutomatica = useRef(false);
  const loginComSenhaConfirmado = useRef<string | null>(null);

  const verificacaoSessaoAtual = useRef(0);
  const recuperacaoSessaoEmCurso = useRef(false);

  const [verificandoPrazo, setVerificandoPrazo] = useState(false);
  const usuarioAtualId = useRef<string | null>(null);
  const estadoAnteriorApp = useRef(AppState.currentState);

  const router = useRouter();
  const segments = useSegments();
  const params = useGlobalSearchParams();

  const desbloqueioSolicitado =
    params.desbloquearComBiometria === "true";

  const [mostrarAutorizacaoBiometrica, setMostrarAutorizacaoBiometrica] = useState(false);
  const rotaAtual = segments.join("/");

  useEffect(() => {
    const cancelarEscuta = ouvirLoginComSenha((usuarioId) => {
      loginComSenhaConfirmado.current = usuarioId;

      if (usuarioAtualId.current === usuarioId) {
        tentativaBiometricaAutomatica.current = true;

        setBloqueioManual(false);
        setPerfilEncerrado(false);
        setAplicacaoBloqueada(false);
      }
    });

    return cancelarEscuta;
  }, []);

  const [idiomaGuardado, setIdiomaGuardado] =
    useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("user-language")
      .then(async (idioma) => {
        if (idioma) await i18n.changeLanguage(idioma);
        setIdiomaGuardado(!!idioma);
      })
      .catch((erro) => {
        console.error("Erro ao verificar idioma:", erro);
        setIdiomaGuardado(true);
      });
  }, []);

  const estaEmAreaPrivada = segments[0] === "(tabs)" || segments[0] === "(tabsProf)" || rotaAtual === "perfilProfissional" || rotaAtual === "editarPerfilProf";

  const deveOcultarAreaPrivada = estaEmAreaPrivada && (perfilEncerrado || bloqueioManual || !acessoPrivadoAutorizado);

  const [processandoAutorizacao, setProcessandoAutorizacao] = useState(false);

  useEffect(() => {
    const perfilCliente =
      tipoUtilizador === "cliente" &&
      rotaAtual.includes("(tabs)");

    const perfilProfissional =
      rotaAtual === "perfilProfissional" ||
      rotaAtual.includes("(tabsProf)");

    if (
      params.solicitarBiometria === "true" &&
      appPronta &&
      sessaoAtiva &&
      (perfilCliente || perfilProfissional)
    ) {
      setMostrarAutorizacaoBiometrica(true);
    }
  }, [
    params.solicitarBiometria,
    appPronta,
    sessaoAtiva,
    tipoUtilizador,
    rotaAtual,
  ]);

  useEffect(() => {
    async function verificarSessaoInicial() {
      verificacaoSessaoAtual.current += 1;
      const numeroVerificacao = verificacaoSessaoAtual.current;
      try {
        const bloqueioGuardado = await obterBloqueioManual();
        setBloqueioManual(bloqueioGuardado);

        const { data: { session } } = await supabase.auth.getSession();

        if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

        console.log(
          "🔐 Sessão restaurada:",
          session?.user ? "SIM" : "NÃO"
        );

        if (session?.user) {
          const [preferencia, perfilEstavaEncerrado] =
            await Promise.all([
              obterPreferenciaBiometrica(session.user.id),
              obterPerfilEncerrado(),
            ]);

          if (numeroVerificacao !== verificacaoSessaoAtual.current) return;
          setPerfilEncerrado(perfilEstavaEncerrado);

          usuarioAtualId.current = session.user.id;
          const expirada = preferencia ? await biometriaExpirada(session.user.id) : false;
          if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

          setBiometriaAtivada(preferencia);
          setAplicacaoBloqueada(expirada || bloqueioGuardado);

          setSessaoAtiva(true);

          await determinarTipoUtilizador(
            session.user.id,
            numeroVerificacao
          );
        } else {
          usuarioAtualId.current = null;
          setSessaoAtiva(false);
          setBiometriaAtivada(false);
          setAplicacaoBloqueada(false);
        }

      } catch (error) {
        if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

        setFalhaSeguranca(true);

        console.error(
          "Erro ao verificar sessão inicial:",
          error
        );

        setAplicacaoBloqueada(true);
        setBiometriaAtivada(true);

        try {
          const { error: erroLogout } = await supabase.auth.signOut();

          if (erroLogout) {
            console.error(
              "Erro ao terminar sessão após falha de segurança:",
              erroLogout
            );
          }
        } catch (erroSaida) {
          console.error(
            "Erro ao terminar sessão após falha de segurança:",
            erroSaida
          );
        }
        setSessaoAtiva(false);
        setTipoUtilizador(null);
        setBiometriaAtivada(false);
        setAplicacaoBloqueada(true);
      } finally {
        if (numeroVerificacao === verificacaoSessaoAtual.current) {
          setAppPronta(true);
        }
      }
    }
    verificarSessaoInicial();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (evento, session) => {
        if (evento === "SIGNED_IN" && session?.user) {
          const usuarioId = session.user.id;

          verificacaoSessaoAtual.current += 1;
          const numeroVerificacao = verificacaoSessaoAtual.current;

          tentativaBiometricaAutomatica.current = false;
          setAplicacaoEmPrimeiroPlano(
            AppState.currentState === "active"
          );

          setSessaoAtiva(true);
          setBiometriaAtivada(true);
          setAplicacaoBloqueada(true);
          setAppPronta(false);

          void (async () => {
            try {
              const [preferencia] =
                await Promise.all([
                  obterPreferenciaBiometrica(usuarioId),
                  obterPerfilEncerrado(),
                  obterBloqueioManual(),
                ]);

              if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

              const bloqueioAtual = await obterBloqueioManual();
              const perfilEncerradoAtual = await obterPerfilEncerrado();

              if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

              setPerfilEncerrado(perfilEncerradoAtual);
              setBloqueioManual(bloqueioAtual);
              usuarioAtualId.current = usuarioId;

              const expirada = preferencia ? await biometriaExpirada(usuarioId) : false;
              if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

              const entrouComSenha =
                loginComSenhaConfirmado.current === usuarioId;

              setBiometriaAtivada(preferencia);

              if (entrouComSenha) {
                tentativaBiometricaAutomatica.current = true;

                setBloqueioManual(false);
                setPerfilEncerrado(false);
                setAplicacaoBloqueada(false);
              } else {
                setAplicacaoBloqueada(expirada || bloqueioAtual);
              }

              await determinarTipoUtilizador(
                usuarioId,
                numeroVerificacao
              );

              if (numeroVerificacao !== verificacaoSessaoAtual.current) {
                return;
              }

              loginComSenhaConfirmado.current = null;

              setAppPronta(true);

            } catch (error) {
              if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

              setSessaoAtiva(true);
              setFalhaSeguranca(false);

              console.error(
                "Erro ao verificar biometria após login:",
                error
              );

              await supabase.auth.signOut();
            }
          })();
        } else if (evento === "SIGNED_OUT") {
          loginComSenhaConfirmado.current = null;
          
          verificacaoSessaoAtual.current += 1;

          usuarioAtualId.current = null;
          setPerfilEncerrado(false);
          setSessaoAtiva(false);
          setTipoUtilizador(null);
          setBiometriaAtivada(false);
          setAplicacaoBloqueada(false);
          setAppPronta(true);
        }
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  async function tentarRecuperarSessao() {
    if (recuperacaoSessaoEmCurso.current) return;

    recuperacaoSessaoEmCurso.current = true;
    setRecuperandoSessao(true);
    setAplicacaoBloqueada(true);

    verificacaoSessaoAtual.current += 1;
    const numeroVerificacao = verificacaoSessaoAtual.current;

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      if (!session?.user) {
        throw new Error(
          "Não existe uma sessão válida para recuperar."
        );
      }
      const {
        data: { user },
        error: erroUtilizador,
      } = await supabase.auth.getUser();

      if (numeroVerificacao !== verificacaoSessaoAtual.current) {
        console.log("Recuperação cancelada: a sessão foi alterada.");
        return;
      }

      if (erroUtilizador || !user) {
        throw erroUtilizador ?? new Error(
          "Não foi possível validar o utilizador."
        );
      }

      if (user.id !== session.user.id) {
        throw new Error(
          "O utilizador não corresponde à sessão guardada."
        );
      }

      const preferenciaBiometrica =
        await obterPreferenciaBiometrica(user.id);

      if (numeroVerificacao !== verificacaoSessaoAtual.current) {
        console.log("Recuperação cancelada: a sessão foi alterada.");
        return;
      }

      usuarioAtualId.current = user.id;
      const expirada = preferenciaBiometrica ? await biometriaExpirada(user.id) : false;
      if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

      const bloqueioGuardado = await obterBloqueioManual();

      if (numeroVerificacao !== verificacaoSessaoAtual.current) return;

      setBloqueioManual(bloqueioGuardado);
      setBiometriaAtivada(preferenciaBiometrica);
      setAplicacaoBloqueada(expirada || bloqueioGuardado);

      await determinarTipoUtilizador(user.id, numeroVerificacao);

      if (numeroVerificacao !== verificacaoSessaoAtual.current) {
        return;
      }

    } catch (error) {

      if (numeroVerificacao !== verificacaoSessaoAtual.current) {
        return;
      }

      console.error("Erro ao recuperar sessão:", error);
      setFalhaSeguranca(true);
    } finally {
      recuperacaoSessaoEmCurso.current = false;
      setRecuperandoSessao(false);
    }
  }

  async function desbloquearAplicacao() {
    if (autenticacaoBiometricaEmCurso.current) return;

    autenticacaoBiometricaEmCurso.current = true;

    try {
      const autenticado = await autenticarComBiometria();

      if (autenticado && usuarioAtualId.current) {
        await registarAutenticacaoBiometrica(usuarioAtualId.current);

        const bloqueioGuardado = await obterBloqueioManual();

        if (bloqueioGuardado) {
          await removerBloqueioManual();
          await removerPerfilEncerrado();

          setBloqueioManual(false);
          setPerfilEncerrado(false);
        }

        setAplicacaoBloqueada(false);
      }
    } catch (error) {
      console.error(
        "Erro ao desbloquear a ConectaPro:",
        error
      );
    } finally {
      autenticacaoBiometricaEmCurso.current = false;
    }
  }

  async function processarDesbloqueioManual() {
    if (
      desbloqueioManualEmCurso.current ||
      autenticacaoBiometricaEmCurso.current
    ) {
      return;
    }

    desbloqueioManualEmCurso.current = true;

    try {
      const bloqueado = await obterBloqueioManual();

      if (!bloqueado) return;

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user || user.id !== usuarioAtualId.current) {
        Alert.alert(
          i18n.t("login.alertas.erro"),
          i18n.t("biometria.entrar_senha")
        );
        return;
      }

      const preferencia = await obterPreferenciaBiometrica(user.id);

      if (!preferencia) {
        Alert.alert(
          i18n.t("biometria.desativada"),
          i18n.t("biometria.entrar_senha")
        );
        return;
      }

      const ultimoUtilizador = await obterUltimoUtilizador();

      if (!ultimoUtilizador || ultimoUtilizador !== user.id) {
        Alert.alert(
          i18n.t("biometria.conta_diferente"),
          i18n.t("biometria.entrar_senha")
        );
        return;
      }

      await desbloquearAplicacao();
    } catch (error) {
      console.error("Erro ao processar desbloqueio manual:", error);
    } finally {
      router.setParams({
        desbloquearComBiometria: undefined,
      });

      desbloqueioManualEmCurso.current = false;
    }
  }

  useEffect(() => {
    if (!appPronta || !sessaoAtiva || !desbloqueioSolicitado || !bloqueioManual) {
      return;
    }

    void processarDesbloqueioManual();
  }, [appPronta, sessaoAtiva, desbloqueioSolicitado, bloqueioManual,]);

  useEffect(() => {
    if (!appPronta || !sessaoAtiva || !biometriaAtivada || !aplicacaoBloqueada || perfilEncerrado || bloqueioManual || falhaSeguranca || verificandoPrazo) {
      return;
    }

    if (rotaAtual === "" || rotaAtual === "index") {
      return;
    }

    if (!aplicacaoEmPrimeiroPlano) {
      return;
    }

    if (tentativaBiometricaAutomatica.current) {
      return;
    }

    tentativaBiometricaAutomatica.current = true;
    void desbloquearAplicacao();
  }, [appPronta, sessaoAtiva, biometriaAtivada, aplicacaoBloqueada, perfilEncerrado, bloqueioManual, falhaSeguranca, verificandoPrazo, aplicacaoEmPrimeiroPlano, rotaAtual,]);

  useEffect(() => {
    if (!appPronta || !sessaoAtiva || !biometriaAtivada) return;

    const subscription = AppState.addEventListener("change", (proximoEstado) => {
      const anterior = estadoAnteriorApp.current;
      estadoAnteriorApp.current = proximoEstado;
      if (autenticacaoBiometricaEmCurso.current) return;

      if (proximoEstado === "background") {
        setAplicacaoEmPrimeiroPlano(false);
        tentativaBiometricaAutomatica.current = false;
      } else if (proximoEstado === "active") {
        setAplicacaoEmPrimeiroPlano(true);
        if (anterior !== "active" && usuarioAtualId.current) {
          setVerificandoPrazo(true);
          setAplicacaoBloqueada(true);
          const id = usuarioAtualId.current;
          void (async () => {
            try {
              const expirada = await biometriaExpirada(id);
              const bloqueioGuardado = await obterBloqueioManual();

              if (usuarioAtualId.current !== id) return;

              if (bloqueioGuardado) {
                setBloqueioManual(true);
                setAplicacaoBloqueada(true);
              } else if (!expirada) {
                setAplicacaoBloqueada(false);
              } else {
                tentativaBiometricaAutomatica.current = false;
              }
            } catch (erro) {
              console.error("Erro ao verificar prazo da biometria:", erro);
            } finally {
              setVerificandoPrazo(false);
            }
          })();
        }
      }
    });
    return () => subscription.remove();
  }, [appPronta, sessaoAtiva, biometriaAtivada]);

  useEffect(() => {
    if (params.bloquear !== "true") return;

    let ativo = true;

    async function confirmarBloqueio() {
      const bloqueado = await obterBloqueioManual();

      if (!ativo || !bloqueado) return;

      setBloqueioManual(true);
      setPerfilEncerrado(true);
      setAplicacaoBloqueada(true);
    }

    void confirmarBloqueio();

    return () => {
      ativo = false;
    };
  }, [params.bloquear]);

  async function sairDaContaBloqueada() {
    verificacaoSessaoAtual.current += 1;
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        console.error("Erro ao terminar sessão:", error);
        setFalhaSeguranca(true);
        setAplicacaoBloqueada(true);
        return;
      }

      await removerPerfilEncerrado();
      setPerfilEncerrado(false);

      setSessaoAtiva(false);
      setTipoUtilizador(null);
      setBiometriaAtivada(false);
      setAplicacaoBloqueada(false);
      setFalhaSeguranca(false);

      router.replace("/landing");
    } catch (error) {
      console.error("Erro ao sair da conta bloqueada:", error);
      setFalhaSeguranca(true);
      setAplicacaoBloqueada(true);
    }
  }

  async function determinarTipoUtilizador(
    userId: string,
    numeroVerificacao?: number
  ) {
    const verificacaoValida = () =>
      numeroVerificacao === undefined ||
      numeroVerificacao === verificacaoSessaoAtual.current;
    const { data: prof, error: erroProf } = await supabase
      .from("profissionais")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (erroProf) {
      throw erroProf;
    }

    if (!verificacaoValida()) return;

    if (prof) {
      setTipoUtilizador("profissional");
      return;
    }

    const { data: user, error: erroUser } = await supabase
      .from("usuarios")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (erroUser) {
      throw erroUser;
    }

    if (!verificacaoValida()) return;

    if (user) {
      setTipoUtilizador("cliente");
      return;
    }

    setTipoUtilizador("novo");
  }

  useEffect(() => {
    if (!appPronta) return;

    async function sincronizarDesbloqueio() {
      if (!sessaoAtiva || !appPronta) return;

      const bloqueado = await obterBloqueioManual();
      const encerrado = await obterPerfilEncerrado();

      if (!bloqueado && !encerrado && (bloqueioManual || perfilEncerrado)) {
        setBloqueioManual(false);
        setPerfilEncerrado(false);
      }
    }

    void sincronizarDesbloqueio();

    const rotaAtual = segments.join("/");
    const estaNasAbasCliente = rotaAtual.includes("(tabs)");
    const estaNasAbasProfissional = rotaAtual.includes("(tabsProf)");
    const estaEmRotaPrivada = estaNasAbasCliente || estaNasAbasProfissional || rotaAtual === "perfilProfissional" || rotaAtual === "editarPerfilProf";
    const estaNaEntrada = rotaAtual === "" || rotaAtual === "index" || rotaAtual === "landing" || rotaAtual === "login";
    const estaEmCadastro = segments[0] === "cadastroUser" || segments[0] === "cadastroProf";

    if (idiomaGuardado === null) return;

    if (
      (rotaAtual === "" || rotaAtual === "index") &&
      !acessoPrivadoAutorizado &&
      (idiomaGuardado || sessaoAtiva)
    ) {
      router.replace("/login");
      return;
    }

    if (appPronta && perfilEncerrado && estaEmRotaPrivada) {
      router.replace("/landing" as any);
      return;
    }

    if (!sessaoAtiva && estaEmRotaPrivada) {
      router.replace("/landing" as any);
      return;
    }

    if (acessoPrivadoAutorizado && !perfilEncerrado && !bloqueioManual && params.bloquear !== "true" && estaNaEntrada && !estaEmCadastro && tipoUtilizador) {
      if (tipoUtilizador === "profissional") {
        router.replace("/(tabsProf)/perfilProf" as any);
      }
      else if (tipoUtilizador === "cliente") {
        router.replace("/(tabs)/feed" as any);
      }
    }
  }, [appPronta, sessaoAtiva, tipoUtilizador, segments, acessoPrivadoAutorizado, perfilEncerrado, idiomaGuardado]
  );

  if (falhaSeguranca) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#ffffff",
          padding: 24,
        }}
      >
        <Text
          style={{
            fontSize: 20,
            fontWeight: "bold",
            color: "#0b51c5",
            textAlign: "center",
            marginBottom: 12,
          }}
        >
          {t("biometria.falha_seguranca")}
        </Text>

        <Text
          style={{
            fontSize: 15,
            color: "#555555",
            textAlign: "center",
          }}
        >
          {t("biometria.bloqueio_temporario")}
        </Text>
        <View style={{ marginTop: 24, width: "100%" }}>
          <Button
            title={recuperandoSessao ? t("biometria.verificar_sessao") : t("chat.tentar_novamente")}
            color="#0b51c5"
            onPress={tentarRecuperarSessao}
            disabled={recuperandoSessao}
          />
        </View>
        <View style={{ marginTop: 12, width: "100%" }}>
          <Button
            title={t("biometria.sair")}
            color="#777777"
            onPress={sairDaContaBloqueada}
            disabled={recuperandoSessao}
          />
        </View>

      </View>
    );
  }

  const ativarBiometriaAposCadastro = async () => {
    if (processandoAutorizacao) return;

    setProcessandoAutorizacao(true);

    try {
      const { data } = await supabase.auth.getUser();
      const usuarioId = data.user?.id;

      if (!usuarioId) {
        Alert.alert(
          i18n.t("login.alertas.erro"),
          i18n.t("biometria.conta_nao_identificada")
        );
        return;
      }

      const biometria = await verificarBiometria();

      if (!biometria.disponivel) {
        Alert.alert(
          i18n.t("biometria.indisponivel"),
          i18n.t("biometria.configurar")
        );
        return;
      }

      const autenticado = await autenticarComBiometria();

      if (!autenticado) {
        return;
      }

      await guardarPreferenciaBiometrica(usuarioId, true);
      await guardarUltimoUtilizador(usuarioId);

      const { data: { user } } = await supabase.auth.getUser();

      if (!user?.email) {
        throw new Error("Não foi possível recuperar o email da conta.");
      }

      await SecureStore.setItemAsync(
        "conectapro_email_biometria",
        user.email.trim().toLowerCase()
      );

      setBiometriaAtivada(true);

      await registarAutenticacaoBiometrica(usuarioId);

      fecharAutorizacaoBiometrica();

    } catch (error) {
      console.error("Erro ao ativar biometria:", error);

      Alert.alert(
        i18n.t("login.alertas.erro"),
        i18n.t("biometria.falha_ativar")
      );
    } finally {
      setProcessandoAutorizacao(false);
    }
  };

  const fecharAutorizacaoBiometrica = () => {
    setMostrarAutorizacaoBiometrica(false);
    router.setParams({ solicitarBiometria: undefined });
  };

  const recusarBiometriaAposCadastro = async () => {
    if (processandoAutorizacao) return;

    setProcessandoAutorizacao(true);

    try {
      const { data } = await supabase.auth.getUser();
      const usuarioId = data.user?.id;

      if (!usuarioId) {
        Alert.alert(
          i18n.t("login.alertas.erro"),
          i18n.t("biometria.conta_nao_identificada")
        );
        return;
      }

      await guardarPreferenciaBiometrica(usuarioId, false);

      setBiometriaAtivada(false);
      setAplicacaoBloqueada(false);

      fecharAutorizacaoBiometrica();

    } catch (error) {
      console.error("Erro ao guardar preferência biométrica:", error);

      Alert.alert(
        i18n.t("login.alertas.erro"),
        i18n.t("biometria.falha_escolha")
      );
    } finally {
      setProcessandoAutorizacao(false);
    }
  };

  return (
    <>
    <StatusBar hidden={false} style="dark" />
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="landing" />
          <Stack.Screen name="login" />
          <Stack.Screen name="novaSenha" />
          <Stack.Screen name="cadastroUser" />
          <Stack.Screen name="cadastroProf" />
          <Stack.Screen name="perfilProfissional" />
        </Stack>
      </View>

      {(!appPronta ||
        idiomaGuardado === null ||
        ((rotaAtual === "" || rotaAtual === "index") &&
          (idiomaGuardado || sessaoAtiva))) && (

          <View
            pointerEvents="auto"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 9999,
              elevation: 9999,
              backgroundColor: "#ffffff",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator size="large" color="#0b51c5" />
          </View>
        )}

      {appPronta && deveOcultarAreaPrivada && (
        <View
          pointerEvents="auto"
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 9998,
            elevation: 9998,
            backgroundColor: "#ffffff",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="large" color="#0b51c5" />
        </View>
      )}

      <Modal
        visible={mostrarAutorizacaoBiometrica}
        transparent
        animationType="fade"
        onRequestClose={() => { }}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.55)",
            justifyContent: "center",
            alignItems: "center",
            padding: 24,
          }}
        >
          <View
            style={{
              width: "100%",
              backgroundColor: "#fff",
              borderRadius: 20,
              padding: 26,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 42, marginBottom: 12 }}>
              🔐
            </Text>

            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                textAlign: "center",
                color: "#222739",
                marginBottom: 12,
              }}
            >
              {t("biometria.ativar_pergunta")}
            </Text>

            <Text
              style={{
                fontSize: 15,
                textAlign: "center",
                color: "#585860",
                marginBottom: 24,
                lineHeight: 22,
              }}
            >
              {t("biometria.ativar_descricao")}
            </Text>

            <Pressable
              onPress={ativarBiometriaAposCadastro}
              disabled={processandoAutorizacao}
              style={{
                backgroundColor: "#2c72a8",
                padding: 15,
                borderRadius: 10,
                width: "100%",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                {t("biometria.ativar")}
              </Text>
            </Pressable>

            <Pressable
              onPress={recusarBiometriaAposCadastro}
              disabled={processandoAutorizacao}
              style={{
                padding: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#585860", fontWeight: "600" }}>
                {t("biometria.agora_nao")}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

import i18n from "../i18n";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

const CHAVE_BIOMETRIA = "conectapro_biometria_";

const CHAVE_ACESSO_GUARDADO = "conectapro_acesso_guardado";

const CHAVE_PERFIL_ENCERRADO = "conectapro_perfil_encerrado";
const CHAVE_BLOQUEIO_MANUAL = "conectapro_bloqueio_manual";
const CHAVE_ULTIMO_UTILIZADOR = "conectapro_ultimo_utilizador";

export async function guardarPreferenciaBiometrica(
  usuarioId: string,
  ativada: boolean,
) {
  await SecureStore.setItemAsync(
    `${CHAVE_BIOMETRIA}${usuarioId}`,
    ativada ? "true" : "false",
  );
}

export async function obterPreferenciaBiometrica(
  usuarioId: string,
): Promise<boolean> {
  const valor = await SecureStore.getItemAsync(
    `${CHAVE_BIOMETRIA}${usuarioId}`,
  );

  return valor === "true";
}

export async function verificarPreferenciaBiometricaDefinida(
  usuarioId: string,
): Promise<boolean> {
  const valor = await SecureStore.getItemAsync(
    `conectapro_biometria_${usuarioId}`,
  );

  return valor !== null;
}

export async function removerPreferenciaBiometrica(usuarioId: string) {
  await SecureStore.deleteItemAsync(`${CHAVE_BIOMETRIA}${usuarioId}`);
}

export async function verificarBiometria() {
  const possuiHardware = await LocalAuthentication.hasHardwareAsync();

  const possuiBiometriaConfigurada =
    await LocalAuthentication.isEnrolledAsync();

  const tiposDisponiveis =
    await LocalAuthentication.supportedAuthenticationTypesAsync();

  return {
    disponivel: possuiHardware && possuiBiometriaConfigurada,
    possuiHardware,
    possuiBiometriaConfigurada,
    reconhecimentoFacial: tiposDisponiveis.includes(
      LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
    ),
    impressaoDigital: tiposDisponiveis.includes(
      LocalAuthentication.AuthenticationType.FINGERPRINT,
    ),
  };
}

export async function autenticarComBiometria() {
  const resultado = await LocalAuthentication.authenticateAsync({
    promptMessage: i18n.t("biometria.autenticar"),
    cancelLabel: i18n.t("biometria.cancelar"),
    fallbackLabel: i18n.t("biometria.codigo_dispositivo"),
    disableDeviceFallback: false,
  });

  return resultado.success;
}

export async function verificarAcessoGuardado(
  usuarioId: string,
): Promise<boolean> {
  try {
    const acesso = await SecureStore.getItemAsync(
      `${CHAVE_ACESSO_GUARDADO}_${usuarioId}`,
    );

    return acesso === "true";
  } catch (error) {
    console.error("Erro ao verificar acesso guardado:", error);

    return false;
  }
}

export async function guardarAcessoGuardado(
  usuarioId: string,
  autorizado: boolean,
): Promise<void> {
  try {
    const chave = `${CHAVE_ACESSO_GUARDADO}_${usuarioId}`;

    if (autorizado) {
      await SecureStore.setItemAsync(chave, "true");
    } else {
      await SecureStore.deleteItemAsync(chave);
    }
  } catch (error) {
    console.error("Erro ao guardar preferência de acesso:", error);

    throw error;
  }
}

export async function removerAcessoGuardado(usuarioId: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(`${CHAVE_ACESSO_GUARDADO}_${usuarioId}`);
  } catch (error) {
    console.error("Erro ao remover acesso guardado:", error);

    throw error;
  }
}

export async function guardarTokenBiometrico(
  usuarioId: string,
  refreshToken: string,
): Promise<void> {
  await SecureStore.setItemAsync(
    `conectapro_token_biometrico_${usuarioId}`,
    refreshToken,
    {
      requireAuthentication: true,
      authenticationPrompt: "Autorizar acesso à ConectaPro",
    },
  );
}

export async function obterTokenBiometrico(
  usuarioId: string,
): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(
      `conectapro_token_biometrico_${usuarioId}`,
      {
        requireAuthentication: true,
        authenticationPrompt: "Entrar na ConectaPro com biometria",
      },
    );
  } catch (error) {
    console.error("Erro ao recuperar token biométrico:", error);

    return null;
  }
}

export async function removerTokenBiometrico(usuarioId: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(
      `conectapro_token_biometrico_${usuarioId}`,
    );
  } catch (error) {
    console.error("Erro ao remover token biométrico:", error);

    throw error;
  }
}

export async function guardarUltimoUtilizador(
  usuarioId: string,
): Promise<void> {
  await SecureStore.setItemAsync(CHAVE_ULTIMO_UTILIZADOR, usuarioId);
}

export async function obterUltimoUtilizador(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(CHAVE_ULTIMO_UTILIZADOR);
  } catch (error) {
    console.error("Erro ao recuperar último utilizador:", error);

    return null;
  }
}

export async function removerUltimoUtilizador(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(CHAVE_ULTIMO_UTILIZADOR);
  } catch (error) {
    console.error("Erro ao remover último utilizador:", error);

    throw error;
  }
}

export async function guardarPerfilEncerrado(
  encerrado: boolean,
): Promise<void> {
  try {
    await SecureStore.setItemAsync(
      CHAVE_PERFIL_ENCERRADO,
      encerrado ? "true" : "false",
    );
  } catch (error) {
    console.error("Erro ao guardar estado do perfil:", error);

    throw error;
  }
}

export async function obterPerfilEncerrado(): Promise<boolean> {
  try {
    const valor = await SecureStore.getItemAsync(CHAVE_PERFIL_ENCERRADO);

    return valor === "true";
  } catch (error) {
    console.error("Erro ao recuperar estado do perfil:", error);

    return true;
  }
}

export async function removerPerfilEncerrado(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(CHAVE_PERFIL_ENCERRADO);
  } catch (error) {
    console.error("Erro ao remover o estado de encerramento do perfil:", error);
    throw error;
  }
}

const DURACAO_BIOMETRIA_MS = 24 * 60 * 60 * 1000;
const CHAVE_ULTIMA_BIOMETRIA = "conectapro_ultima_biometria_";

export async function registarAutenticacaoBiometrica(
  usuarioId: string,
): Promise<void> {
  await SecureStore.setItemAsync(
    `${CHAVE_ULTIMA_BIOMETRIA}${usuarioId}`,
    String(Date.now()),
  );
}

export async function biometriaExpirada(usuarioId: string): Promise<boolean> {
  const valor = await SecureStore.getItemAsync(
    `${CHAVE_ULTIMA_BIOMETRIA}${usuarioId}`,
  );
  if (!valor) return true;
  const data = Number(valor);
  if (!Number.isFinite(data) || data > Date.now()) return true;
  return Date.now() - data >= DURACAO_BIOMETRIA_MS;
}

export async function guardarBloqueioManual(bloqueado: boolean): Promise<void> {
  await SecureStore.setItemAsync(
    CHAVE_BLOQUEIO_MANUAL,
    bloqueado ? "true" : "false",
  );
}

export async function obterBloqueioManual(): Promise<boolean> {
  const valor = await SecureStore.getItemAsync(CHAVE_BLOQUEIO_MANUAL);

  return valor === "true";
}

export async function removerBloqueioManual(): Promise<void> {
  await SecureStore.deleteItemAsync(CHAVE_BLOQUEIO_MANUAL);
}
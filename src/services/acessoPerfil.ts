// Comunicação interna entre o layout e os ecrãs de autenticação.
// A validação da identidade acontece sempre no layout.
type GestorAcesso = {
  encerrar: () => Promise<void>;
  entrarComBiometria: (email: string) => Promise<boolean>;
  confirmarLoginComSenha: (usuarioId: string) => Promise<void>;
};
let gestor: GestorAcesso | null = null;
export function registarGestorAcesso(valor: GestorAcesso | null) { gestor = valor; }
export async function encerrarPerfil() {
  if (!gestor) throw new Error("Gestor de acesso indisponível.");
  await gestor.encerrar();
}
export async function entrarComBiometria(email: string) {
  if (!gestor) return false;
  return gestor.entrarComBiometria(email);
}
export async function confirmarLoginComSenha(usuarioId: string) {
  if (!gestor) throw new Error("Gestor de acesso indisponível.");
  await gestor.confirmarLoginComSenha(usuarioId);
}

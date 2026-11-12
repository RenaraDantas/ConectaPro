import { supabase } from "./supabase";

interface SignUpParams {
  nome: string;
  email: string;
  telefone: string;
  nacionalidade: string;
  endereco: string;
  role: "usuario" | "profissional";
  password: string;
}

// 🚀 FUNÇÃO DE REGISTO (Sign Up)
export async function signUpUser({
  nome,
  email,
  telefone,
  nacionalidade,
  endereco,
  role,
  password,
}: SignUpParams) {
  // Passo A: Cria o utilizador no painel de Autenticação do Supabase
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError) throw new Error(authError.message);
  if (!authData.user)
    throw new Error("Não foi possível gerar os dados do utilizador.");

  // Passo B: Insere os dados adicionais na tua tabela 'usuarios' usando o ID gerado
  const { error: dbError } = await supabase.from("usuarios").insert({
    id: authData.user.id, // Vincula diretamente ao ID de autenticação
    nome,
    email,
    telefone,
    nacionalidade,
    endereco,
    role,
  });

  if (dbError) {
    // Se falhar ao guardar na tabela, limpa o utilizador criado para não gerar lixo
    await supabase.auth.signOut();
    throw new Error(dbError.message);
  }

  return authData.user;
}

export async function signInUser(email: string, password: string) {
  // Passo 1: Faz o login na autenticação nativa do Supabase
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) throw new Error(authError.message);
  if (!authData.user) throw new Error("Usuário não encontrado.");

  // Passo 2: Busca os dados complementares e a 'role' na tabela 'usuarios'
  const { data: userData, error: dbError } = await supabase
    .from("usuarios")
    .select("role, nome")
    .eq("id", authData.user.id)
    .single(); // Traz apenas uma linha exata

  if (dbError) throw new Error("Erro ao buscar perfil do usuário: " + dbError.message);

  // Retorna o id do auth junto com a role e nome vindos da tabela do banco de dados
  return {
    id: authData.user.id,
    role: userData.role as "usuario" | "profissional",
    nome: userData.nome
  };
}

import i18n from "../i18n";
import { supabase } from "./supabase";
import { File } from "expo-file-system";

export interface Conversa {
  id: string;
  cliente_id: string;
  profissional_id: string;
  criado_em: string;
}

export type PerfilMensagens = "cliente" | "profissional";

export interface ResumoConversa {
  id: string;
  nomeContacto: string;
  fotoContacto: string | null;
  ultimaMensagem: Pick<Mensagem, "conteudo" | "tipo"> | null;
  dataUltimaMensagem: string;
  naoLidas: number;
}

export interface Mensagem {
  id: string;
  conversa_id: string;
  remetente_id: string;
  conteudo: string;
  tipo: "texto" | "imagem";
  imagem_path: string | null;
  lida_em: string | null;
  criado_em: string;
}

export async function obterUsuarioAtual() {
  const { data, error } = await supabase.auth.getUser();

  if (error) throw error;
  if (!data.user) {
    throw new Error("Utilizador não autenticado.");
  }

  return data.user;
}

export async function iniciarConversa(
  profissionalId: string
): Promise<Conversa> {
  const usuario = await obterUsuarioAtual();

  if (usuario.id === profissionalId) {
    throw new Error(
      "Não pode iniciar uma conversa consigo próprio."
    );
  }

  const { data: cliente, error: clienteError } =
    await supabase
      .from("usuarios")
      .select("id")
      .eq("id", usuario.id)
      .maybeSingle();

  if (clienteError) throw clienteError;

  if (!cliente) {
    throw new Error(
      "Apenas clientes podem iniciar novas conversas."
    );
  }

  const { data: profissional, error: profError } =
    await supabase
      .from("profissionais")
      .select("id")
      .eq("id", profissionalId)
      .maybeSingle();

  if (profError) throw profError;

  if (!profissional) {
    throw new Error("Profissional não encontrado.");
  }

  const { data: existente, error: erroBusca } =
    await supabase
      .from("conversas")
      .select("*")
      .eq("cliente_id", usuario.id)
      .eq("profissional_id", profissionalId)
      .maybeSingle();

  if (erroBusca) throw erroBusca;

  if (existente) {
    return existente as Conversa;
  }

  const { error: erroCriacao } = await supabase
    .from("conversas")
    .upsert(
      {
        cliente_id: usuario.id,
        profissional_id: profissionalId,
      },
      {
        onConflict: "cliente_id,profissional_id",
        ignoreDuplicates: true,
      }
    );

  if (erroCriacao) throw erroCriacao;

  const { data: conversa, error: erroFinal } =
    await supabase
      .from("conversas")
      .select("*")
      .eq("cliente_id", usuario.id)
      .eq("profissional_id", profissionalId)
      .single();

  if (erroFinal) throw erroFinal;

  return conversa as Conversa;
}

export async function obterMensagens(
  conversaId: string
): Promise<Mensagem[]> {
  const { data, error } = await supabase
    .from("mensagens")
    .select("*")
    .eq("conversa_id", conversaId)
    .order("criado_em", { ascending: true });

  if (error) throw error;

  return (data || []) as Mensagem[];
}

export async function enviarMensagem(
  conversaId: string,
  conteudo: string
): Promise<Mensagem> {
  const usuario = await obterUsuarioAtual();

  const texto = conteudo.trim();

  if (!texto || texto.length > 5000) {
    throw new Error(
      "A mensagem deve ter entre 1 e 5000 caracteres."
    );
  }

  const { data, error } = await supabase
    .from("mensagens")
    .insert({
      conversa_id: conversaId,
      remetente_id: usuario.id,
      conteudo: texto,
    })
    .select()
    .single();

  if (error) throw error;

  return data as Mensagem;
}

export async function marcarMensagensLidas(
  conversaId: string
) {
  const { error } = await supabase.rpc(
    "marcar_mensagens_lidas",
    { p_conversa_id: conversaId }
  );

  if (error) throw error;
}

export function subscreverMensagens(
  conversaId: string,
  aoReceber: (mensagem: Mensagem) => void
) {
  const canal = supabase
    .channel(`chat:${conversaId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "mensagens",
        filter: `conversa_id=eq.${conversaId}`,
      },
      (payload) => {
        aoReceber(payload.new as Mensagem);
      }
    )
    .subscribe();    

  return () => {
    void supabase.removeChannel(canal);
  };
}

export async function listarConversasComResumo(
  perfil: PerfilMensagens,
  usuarioId: string
): Promise<ResumoConversa[]> {
  const { data, error } = await supabase
    .from("conversas")
    .select("id, cliente_id, profissional_id, criado_em")
    .eq(`${perfil}_id`, usuarioId)
    .order("criado_em", { ascending: false });

  if (error) throw error;

  const resumos = await Promise.all((data ?? []).map(async (conversa) => {
    const [ultima, naoLidas, contacto] = await Promise.all([
      supabase.from("mensagens")
        .select("conteudo, tipo, criado_em")
        .eq("conversa_id", conversa.id)
        .order("criado_em", { ascending: false })
        .order("id", { ascending: false })
        .limit(1)
        .maybeSingle(),
      contarMensagensNaoLidas(usuarioId, { conversaId: conversa.id }),
      perfil === "cliente"
        ? obterContactoProfissional(conversa.profissional_id)
        : obterNomeCliente(conversa.cliente_id).then((nome) => ({ nome, foto: null })),
    ]);

    if (ultima.error) throw ultima.error;

    return {
      id: conversa.id,
      nomeContacto: contacto.nome,
      fotoContacto: contacto.foto,
      ultimaMensagem: ultima.data,
      dataUltimaMensagem: ultima.data?.criado_em ?? conversa.criado_em,
      naoLidas,
    };
  }));

  return resumos.sort((a, b) => Date.parse(b.dataUltimaMensagem) - Date.parse(a.dataUltimaMensagem));
}

export async function obterConversa(
  conversaId: string
): Promise<Conversa> {
  const usuario = await obterUsuarioAtual();

  const { data, error } = await supabase
    .from("conversas")
    .select("*")
    .eq("id", conversaId)
    .single();

  if (error) throw error;

  if (
    data.cliente_id !== usuario.id &&
    data.profissional_id !== usuario.id
  ) {
    throw new Error("Não tem acesso a esta conversa.");
  }
  return data as Conversa;
}

export async function obterNomeCliente(
  clienteId: string
): Promise<string> {
  const { data, error } = await supabase
    .from("usuarios")
    .select("nome")
    .eq("id", clienteId)
    .single();

  if (error) throw error;

  return data.nome || i18n.t("chat.cliente");
}

export async function obterNomeProfissional(
  profissionalId: string
): Promise<string> {
  const contacto = await obterContactoProfissional(profissionalId);
  return contacto.nome;
}

async function obterContactoProfissional(profissionalId: string) {
  const { data, error } = await supabase
    .from("profissionais")
    .select("nome, nome_empresa, logo_url")
    .eq("id", profissionalId)
    .single();

  if (error) throw error;

  return {
    nome: data.nome_empresa?.trim() || data.nome?.trim() || i18n.t("chat.profissional"),
    foto: data.logo_url?.trim() || null,
  };
}

export async function contarMensagensNaoLidas(
  usuarioId: string,
  origem: PerfilMensagens | { conversaId: string }
): Promise<number> {
  const perfil = typeof origem === "string" ? origem : null;
  const consulta = supabase
    .from("mensagens")
    .select(perfil ? `id, conversas!inner(${perfil}_id)` : "id", { count: "exact", head: true })
    .is("lida_em", null)
    .neq("remetente_id", usuarioId);

  if (typeof origem === "string") {
    consulta.eq(`conversas.${origem}_id`, usuarioId);
  } else {
    consulta.eq("conversa_id", origem.conversaId);
  }

  const { count, error } = await consulta;

  if (error) throw error;

  return count ?? 0;
}

export function acompanharAlteracoesMensagens(
  canalId: string,
  atualizar: () => void,
  destinatarioId?: string
) {
  const filtro = {
    schema: "public",
    table: "mensagens",
    ...(destinatarioId && { filter: `remetente_id=neq.${destinatarioId}` }),
  };
  const canal = supabase
    .channel(canalId)
    .on("postgres_changes", { ...filtro, event: "INSERT" }, atualizar)
    .on("postgres_changes", { ...filtro, event: "UPDATE" }, atualizar)
    .subscribe((estado) => {
      if (estado === "SUBSCRIBED") atualizar();
    });

  return () => {
    void supabase.removeChannel(canal);
  };
}

export async function enviarImagemChat(
  conversaId: string,
  imagemUri: string,
  mimeType: "image/jpeg" | "image/png" | "image/webp"
): Promise<Mensagem> {
  const usuario = await obterUsuarioAtual();

  await obterConversa(conversaId);

  const extensao =
    mimeType === "image/png"
      ? "png"
      : mimeType === "image/webp"
        ? "webp"
        : "jpg";

  const nomeFicheiro = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 12)}.${extensao}`;

  const caminho = `${conversaId}/${nomeFicheiro}`;

  const ficheiro = new File(imagemUri);

if (!ficheiro.exists) {
  throw new Error(
    "A fotografia selecionada não foi encontrada."
  );
}

const imagemBuffer = await ficheiro.arrayBuffer();

  if (imagemBuffer.byteLength > 5 * 1024 * 1024) {
    throw new Error("A fotografia não pode ultrapassar 5 MB.");
  }

  const { error: erroUpload } = await supabase.storage
    .from("chat-imagens")
    .upload(caminho, imagemBuffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (erroUpload) throw erroUpload;

  const { data, error: erroMensagem } = await supabase
    .from("mensagens")
    .insert({
      conversa_id: conversaId,
      remetente_id: usuario.id,
      conteudo: "",
      tipo: "imagem",
      imagem_path: caminho,
    })
    .select()
    .single();

  if (erroMensagem) {
    throw new Error(
      "A fotografia foi enviada para o Storage, mas não foi possível registar a mensagem: " +
        erroMensagem.message
    );
  }

  return data as Mensagem;
}

export async function obterUrlImagemChat(
  imagemPath: string
): Promise<string> {
  const { data, error } = await supabase.storage
    .from("chat-imagens")
    .createSignedUrl(imagemPath, 60 * 10);

  if (error) throw error;

  return data.signedUrl;
}

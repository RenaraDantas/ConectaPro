import { decode } from "base64-arraybuffer"; // Instalado automaticamente pelo Supabase
import * as FileSystem from "expo-file-system/legacy";
import { supabase } from "./supabase";

/**
 * Envia uma imagem nativa do Expo para o Supabase Storage
 */
export async function uploadImagem(
  fileUri: string,
  idUsuario: string,
  pastaNome: "logo" | "galeria",
) {
  try {
    const nomeFicheiro = `${Date.now()}.${fileUri.split(".").pop()}`;
    const caminhoCompleto = `${idUsuario}/${pastaNome}/${nomeFicheiro}`;

    // 🚀 LENDO O ARQUIVO DE FORMA NATIVA (Corrige o bug do Response.blob)
    const base64Data = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Converte a string Base64 para um binário ArrayBuffer limpo
    const arrayBuffer = decode(base64Data);

    // Executa o upload direto para o teu Bucket público
    const { data, error } = await supabase.storage
      .from("imagens-prestadores")
      .upload(caminhoCompleto, arrayBuffer, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (error) throw error;

    // Captura o link público definitivo da internet
    const { data: publicUrlData } = supabase.storage
      .from("imagens-prestadores")
      .getPublicUrl(caminhoCompleto);

    return publicUrlData.publicUrl;
  } catch (error: any) {
    console.error("Erro real no upload de imagem:", error);
    throw new Error(`Falha ao enviar imagem para a nuvem: ${error.message}`);
  }
}

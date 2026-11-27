import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { AppState } from "react-native";
import {
  acompanharAlteracoesMensagens,
  contarMensagensNaoLidas,
  obterUsuarioAtual,
  type PerfilMensagens,
} from "../services/chatService";

export function useMensagensNaoLidas(perfil: PerfilMensagens) {
  const [quantidade, setQuantidade] = useState(0);

  useFocusEffect(useCallback(() => {
    let ativo = true;
    let ultimaConsulta = 0;
    let removerCanal: (() => void) | undefined;
    let removerEstadoApp: (() => void) | undefined;

    async function acompanhar() {
      const { id } = await obterUsuarioAtual();
      if (!ativo) return;

      function atualizar() {
        if (!ativo) return;
        const consulta = ++ultimaConsulta;

        void contarMensagensNaoLidas(id, perfil).then((total) => {
          if (ativo && consulta === ultimaConsulta) setQuantidade(total);
        }).catch((erro) => {
          if (ativo) console.error("Erro ao contar mensagens por ler:", erro);
        });
      }

      removerCanal = acompanharAlteracoesMensagens(
        `mensagens-nao-lidas:${perfil}:${id}`,
        atualizar,
        id
      );
      const estadoApp = AppState.addEventListener("change", (estado) => {
        if (estado === "active") atualizar();
      });
      removerEstadoApp = () => estadoApp.remove();

      atualizar();
    }

    void acompanhar().catch((erro) => {
      if (ativo) console.error("Erro ao acompanhar mensagens por ler:", erro);
    });

    return () => {
      ativo = false;
      removerCanal?.();
      removerEstadoApp?.();
    };
  }, [perfil]));

  return quantidade > 99 ? "99+" : quantidade || undefined;
}

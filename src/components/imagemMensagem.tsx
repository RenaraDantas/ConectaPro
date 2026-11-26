import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { obterUrlImagemChat } from "../services/chatService";

interface Props {
  imagemPath: string;
  aoPressionar?: (imagemPath: string) => void;
}

export default function ImagemMensagem({ imagemPath, aoPressionar, }: Props) {
    const { t } = useTranslation();
    const [url, setUrl] = useState<string | null>(null);
    const [erro, setErro] = useState(false);

    useEffect(() => {
        let ativo = true;

        setUrl(null);
        setErro(false);

        async function carregarImagem() {
            try {
                const urlAssinada = await obterUrlImagemChat(imagemPath);

                if (ativo) {
                    setUrl(urlAssinada);
                }
            } catch (error) {
                console.error("Erro ao carregar imagem:", error);

                if (ativo) {
                    setErro(true);
                }
            }
        }

        void carregarImagem();

        return () => {
            ativo = false;
        };
    }, [imagemPath]);

    if (erro) {
        return (
            <Text style={styles.erro}>
                {t("chat.erro_carregar_foto")}
            </Text>
        );
    }

    if (!url) {
        return (
            <View style={styles.carregando}>
                <ActivityIndicator color="#2c72a8" />
            </View>
        );
    }

    return (
  <Pressable
    onPress={() => aoPressionar?.(imagemPath)}
    disabled={!aoPressionar}
    accessibilityLabel={t("chat.ampliar_foto")}
  >
    <Image
      source={{ uri: url }}
      style={styles.imagem}
      resizeMode="cover"
    />
  </Pressable>
);
}

const styles = StyleSheet.create({
    imagem: {
        width: 220,
        height: 220,
        borderRadius: 10,
    },
    carregando: {
        width: 220,
        height: 220,
        justifyContent: "center",
        alignItems: "center",
    },
    erro: {
        maxWidth: 220,
        color: "#64748b",
        fontSize: 13,
    },
});

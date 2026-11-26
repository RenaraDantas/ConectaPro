import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from "react-native";
import { Feather } from "@expo/vector-icons";

type Props = {
    aoDesbloquear: () => void;
    carregando?: boolean;
    aoSair: () => void;
};

export default function BloqueioBiometrico({
    aoDesbloquear,
    carregando = false,
}: Props) {
    return (
        <View style={styles.container}>
            <Feather
                name="shield"
                size={62}
                color="#0b51c5"
            />

            <Text style={styles.titulo}>
                ConectaPro
            </Text>

            <Text style={styles.descricao}>
                Autentica-te para continuar.
            </Text>

            {!carregando && (
                <TouchableOpacity
                    style={styles.botao}
                    onPress={aoDesbloquear}
                >
                    <Feather
                        name="lock"
                        size={20}
                        color="#ffffff"
                    />

                    <Text style={styles.textoBotao}>
                        Desbloquear
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#ffffff",
        justifyContent: "center",
        alignItems: "center",
        padding: 30,
    },
    titulo: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#0b51c5",
        marginTop: 20,
    },
    descricao: {
        fontSize: 16,
        color: "#64748b",
        textAlign: "center",
        lineHeight: 24,
        marginTop: 15,
        marginBottom: 35,
    },
    botao: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#0b51c5",
        paddingVertical: 16,
        paddingHorizontal: 30,
        borderRadius: 14,
        gap: 12,
    },
    textoBotao: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "600",
    },
});

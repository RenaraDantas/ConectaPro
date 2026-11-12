import { Feather } from "@expo/vector-icons";
import { ReactNode } from "react";
import { StyleProp, StyleSheet, TextInput, TextInputProps, TextStyle, View, ViewStyle } from "react-native";

type InputProps = TextInputProps & {
  icon?: keyof typeof Feather.glyphMap ;
  leftComponent?: ReactNode;
  rightComponent?: ReactNode;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>; // 🚀 ESTA LINHA EM FALTA É QUE CAUSA O ERRO!
};

export function Input({ icon, leftComponent, style: customStyle, ...rest }: InputProps) {
  // Verificamos se o input é multiline para ajustar o container automaticamente
  const isMultiline = rest.multiline;

  return (
    <View 
      style={[
        styleSheet.container, 
        isMultiline && styleSheet.containerMultiline // Se for multiline, muda altura e alinhamento
      ]}
    >
      {leftComponent}

      {icon && !leftComponent && (
        <Feather 
          name={icon} 
          size={22} 
          color="#2c72a8" 
          style={[
            styleSheet.icon, 
            isMultiline && styleSheet.iconMultiline // Desloca o ícone para o topo se for multiline
          ]} 
        />
      )}
      
      <TextInput 
        style={[
          styleSheet.input, 
          isMultiline && styleSheet.inputMultiline, // Remove o height 100% que limitava o texto
          customStyle // Aplica a altura customizada (ex: 120px) que vem de fora
        ]} 
        {...rest} 
      />
    </View>
  );
}


const styleSheet = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderWidth: 1,
    borderLeftWidth: 3, 
    borderRightWidth: 3, 
    borderColor: "#2c72a8",
    borderRadius: 8,
    backgroundColor: "#ffffff", 
  },
  containerMultiline: {
    height: "auto", // Permite que o container estique com base no tamanho do TextInput interno
    alignItems: "flex-start", // Joga o ícone e o texto para o topo do campo
    paddingTop: 12, // Espaço confortável no topo para o ícone não colar na borda
  },
  icon: {
    paddingLeft: 8,
  },
  iconMultiline: {
    paddingTop: 2, // Ajuste milimétrico para o ícone alinhar perfeitamente com a primeira linha de texto
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    paddingLeft: 10,
    color: "#222739",
    
  },
  inputMultiline: {
    height: "auto",
    minHeight: 120, // Define logo aqui a altura mínima para o campo grande
    paddingTop: 0,  // 🚀 Força o texto a dar espaço da borda superior mas mantendo-se no topo
    paddingBottom: 8,
  }
});

import { Feather } from "@expo/vector-icons";
import { ReactNode } from "react";
import { StyleProp, StyleSheet, TextInput, TextInputProps, TextStyle, View, ViewStyle } from "react-native";

type InputProps = TextInputProps & {
  icon?: keyof typeof Feather.glyphMap ;
  leftComponent?: ReactNode;
  rightComponent?: ReactNode;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
};

export function Input({ icon, leftComponent, style: customStyle, ...rest }: InputProps) {
  const isMultiline = rest.multiline;

  return (
    <View 
      style={[
        styleSheet.container, 
        isMultiline && styleSheet.containerMultiline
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
            isMultiline && styleSheet.iconMultiline
          ]} 
        />
      )}
      
      <TextInput 
        style={[
          styleSheet.input, 
          isMultiline && styleSheet.inputMultiline, 
          customStyle 
        ]}
        placeholderTextColor="#94a3b8"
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
    height: "auto", 
    alignItems: "flex-start", 
    paddingTop: 12, 
  },
  icon: {
    paddingLeft: 8,
  },
  iconMultiline: {
    paddingTop: 2, 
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
    minHeight: 120, 
    paddingTop: 0,  
    paddingBottom: 8,
  }
});

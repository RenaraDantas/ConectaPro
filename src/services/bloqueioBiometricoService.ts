import { AppState } from "react-native";

type FuncaoBloqueio = () => void;

export function observarRegressoAplicacao(
  aoRegressar: FuncaoBloqueio
) {
  let estadoAnterior: string =
    AppState.currentState ?? "active";

  const subscription = AppState.addEventListener(
    "change",
    (proximoEstado) => {
      const estavaEmSegundoPlano =
        estadoAnterior === "background" ||
        estadoAnterior === "inactive";

      if (
        estavaEmSegundoPlano &&
        proximoEstado === "active"
      ) {
        aoRegressar();
      }

      estadoAnterior = proximoEstado;
    }
  );

  return () => subscription.remove();
}

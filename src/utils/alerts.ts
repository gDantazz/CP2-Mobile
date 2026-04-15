import { Alert, Platform } from "react-native";

/*
 alerta compatível com Web e Mobile.
 */
export const showAlert = (
  title: string,
  message: string,
  onOk?: () => void,
) => {
  if (Platform.OS === "web") {
    window.alert(`${title}: ${message}`);
    if (onOk) {
      onOk();
    }
  } else {
    Alert.alert(title, message, [{ text: "OK", onPress: onOk }]);
  }
};

/*
  modal de confirmação (Sim/Não) compatível com Web e Mobile.
 */
export const showConfirm = (
  title: string,
  message: string,
  onConfirm: () => void,
) => {
  if (Platform.OS === "web") {
    const isConfirmed = window.confirm(`${title}: ${message}`);
    if (isConfirmed) {
      onConfirm();
    }
  } else {
    Alert.alert(title, message, [
      { text: "Não", style: "cancel" },
      { text: "Sim", style: "destructive", onPress: onConfirm },
    ]);
  }
};

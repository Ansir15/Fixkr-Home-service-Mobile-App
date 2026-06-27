import { Alert, Platform } from 'react-native';
export const showConfirm = (title, message, confirmLabel = 'OK', cancelLabel = 'Cancel') => {
  return new Promise((resolve) => {
    if (Platform.OS === 'Android' || Platform.OS === 'ios'|| Platform.OS === 'web') {
      const result = window.confirm(`${title}\n\n${message}`);
      resolve(result);
      return;
    }

    Alert.alert(title, message, [
      { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
};

export const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
};
export const showAlert = (title, message) => {
  if (Platform.OS === 'android') {
    window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
};

import { Alert, Platform } from 'react-native';

export const showAlert = (title, message, buttons = [{ text: 'OK' }]) => {
  if (Platform.OS === 'web') {
    // Basic web implementation
    const confirmText = buttons.find(b => b.style === 'destructive' || b.text === 'Delete') ? 'Delete' : 'OK';
    const result = window.confirm(`${title}\n\n${message}`);
    if (result) {
      const confirmButton = buttons.find(b => b.text === confirmText || b.style === 'destructive');
      const okButton = buttons.find(b => b.text === 'OK');
      if (confirmButton && confirmButton.onPress) {
        confirmButton.onPress();
      } else if (okButton && okButton.onPress) {
        okButton.onPress();
      }
    } else {
      const cancelButton = buttons.find(b => b.style === 'cancel');
      if (cancelButton && cancelButton.onPress) {
        cancelButton.onPress();
      }
    }
  } else {
    Alert.alert(title, message, buttons);
  }
};

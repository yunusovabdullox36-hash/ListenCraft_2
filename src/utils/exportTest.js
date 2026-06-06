import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { generateHtml } from './htmlGenerator';
import { showAlert } from './alert';

export const exportTestAsHtml = async (test) => {
  try {
    const htmlContent = generateHtml(test);
    const fileName = `${test.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'test'}.html`;
    
    if (Platform.OS === 'web') {
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
    } else {
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, htmlContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        showAlert('Error', 'Sharing is not available on this device');
      }
    }
  } catch (error) {
    console.error('Export error:', error);
    showAlert('Error', 'Failed to export test');
  }
};

import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** A small vibration, so a farmer feels that the tap worked. */
export const buzz = (good = false) => {
  if (Platform.OS === 'web') return;
  void (good ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync()).catch(() => {});
};

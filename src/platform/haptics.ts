import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { isNative } from './index';

/** Light taps on iOS/Android apps; `navigator.vibrate` where the browser has it; silent otherwise. */
export const haptic = {
  tap() {
    if (isNative) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
    else if ('vibrate' in navigator) navigator.vibrate(8);
  },
  heavy() {
    if (isNative) void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {});
    else if ('vibrate' in navigator) navigator.vibrate(18);
  },
  success() {
    if (isNative) void Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    else if ('vibrate' in navigator) navigator.vibrate([10, 40, 10]);
  },
};

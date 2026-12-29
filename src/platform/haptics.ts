/** Short vibration where the browser supports it (Android Chrome). iOS Safari has no vibration API, so this is a no-op there. */
const buzz = (pattern: number | number[]) => {
  if ('vibrate' in navigator) navigator.vibrate(pattern);
};

export const haptic = {
  tap: () => buzz(8),
  heavy: () => buzz(18),
  success: () => buzz([10, 40, 10]),
};

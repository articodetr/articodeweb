import { createContext, useContext } from 'react';

export type ToastTone = 'success' | 'error';

export const ToastContext = createContext<(message: string, tone?: ToastTone) => void>(() => {});

/** Shows a short message at the bottom of the screen. */
export function useToast() {
  return useContext(ToastContext);
}

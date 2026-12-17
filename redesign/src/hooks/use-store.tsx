import { createContext, useContext, useMemo, useReducer } from 'react';
import type { LanguageEnum } from '@/types/localization';
import { useDefaultLocale } from './use-default-locale';

type State = { locale: LanguageEnum; theme: 'light' | 'dark' };
type Action =
  | { type: 'SET_THEME'; payload: State['theme'] }
  | { type: 'SET_LOCALE'; payload: LanguageEnum };

const StoreContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

function reducer(state: State, action: Action): State {
  return action.type === 'SET_THEME'
    ? { ...state, theme: action.payload }
    : { ...state, locale: action.payload };
}

// _app keys this provider by URL locale and owns translation loading.
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { defaultLocale } = useDefaultLocale();
  const initial: State = { locale: defaultLocale, theme: 'light' };
  const [state, dispatch] = useReducer(reducer, initial);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used within a StoreProvider');
  return store;
}

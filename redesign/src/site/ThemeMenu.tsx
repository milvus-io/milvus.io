import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import type { LanguageEnum } from '@/types/localization';
import { useStore } from '@/hooks/use-store';

const labels: Record<LanguageEnum, [title: string, light: string, dark: string, system: string]> = {
  en: ['Theme', 'Light', 'Dark', 'System'],
  zh: ['主题', '浅色', '深色', '跟随系统'],
  'zh-hant': ['主題', '淺色', '深色', '跟隨系統'],
  ja: ['テーマ', 'ライト', 'ダーク', 'システム設定'],
  ko: ['테마', '라이트', '다크', '시스템 설정'],
  de: ['Design', 'Hell', 'Dunkel', 'System'],
  fr: ['Thème', 'Clair', 'Sombre', 'Système'],
  es: ['Tema', 'Claro', 'Oscuro', 'Sistema'],
  it: ['Tema', 'Chiaro', 'Scuro', 'Sistema'],
  pt: ['Tema', 'Claro', 'Escuro', 'Sistema'],
  ru: ['Тема', 'Светлая', 'Тёмная', 'Системная'],
  id: ['Tema', 'Terang', 'Gelap', 'Sistem'],
  ar: ['المظهر', 'فاتح', 'داكن', 'حسب النظام'],
};

const modes = ['light', 'dark', 'system'] as const;
const icons = [Sun, Moon, Monitor];
type Mode = typeof modes[number];
const key = 'milvus-theme';
const query = '(prefers-color-scheme: dark)';

// Run before the first visible element so a saved preference applies before first paint.
export const themeScript = `(function(){
  var mode;
  try { mode = localStorage.getItem('${key}') } catch {}
  var root = document.documentElement;
  if (mode === 'light' || mode === 'dark') root.dataset.mode = mode;
  root.dataset.theme = root.dataset.mode || (matchMedia('${query}').matches ? 'dark' : 'light');
})();`;

export function ThemeMenu({ open, toggle }: { open: boolean; toggle: () => void }) {
  const { state: { locale } } = useStore();
  const [title, ...choices] = labels[locale];
  const [mode, setMode] = useState<Mode>('system');
  const trigger = useRef<HTMLButtonElement>(null);

  const apply = useCallback((value?: string | null) => {
    const selected = value === 'dark' || value === 'light' ? value : 'system';
    const theme = selected === 'system' ? (matchMedia(query).matches ? 'dark' : 'light') : selected;
    const { dataset } = document.documentElement;
    if (dataset.mode !== selected) dataset.mode = selected;
    if (dataset.theme !== theme) dataset.theme = theme;
    setMode(selected);
  }, []);

  useEffect(() => {
    const system = matchMedia(query);
    const update = () => apply(document.documentElement.dataset.mode);
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) apply(event.newValue);
    }
    update();
    system.addEventListener('change', update);
    window.addEventListener('storage', sync);
    return () => {
      system.removeEventListener('change', update);
      window.removeEventListener('storage', sync);
    };
  }, [apply]);

  function select(value: Mode) {
    apply(value);
    try {
      if (value === 'system') localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch { /* The current page can still change theme without storage. */ }
    toggle();
    trigger.current?.focus();
  }

  return <div className="mv-dropdown mv-theme">
    <button className="mv-icon" ref={trigger} aria-label={title} title={title}
      aria-expanded={open} aria-controls="theme-options" onClick={toggle}>
      <Sun size={19} aria-hidden="true" /><Moon size={18} aria-hidden="true" />
    </button>
    <div id="theme-options" role="group" aria-label={title} className="mv-panel" hidden={!open}>
      {modes.map((value, i) => {
        const Icon = icons[i];
        return <button key={value} aria-pressed={mode === value} onClick={() => select(value)}>
          <Icon size={16} aria-hidden="true" />{choices[i]}
          {mode === value && <Check size={15} aria-hidden="true" />}
        </button>;
      })}
    </div>
  </div>;
}

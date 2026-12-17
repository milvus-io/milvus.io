import icon from '../../../public/inkeep/milvus-icon-white.png';
import { Sparkles } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { useStore } from '@/hooks/use-store';
import type { LanguageEnum } from '@/types/localization';
import styles from '@/styles/inkeepButton.module.css';

const Chat = dynamic(() => import('@/components/inkeep/InkeepModalChat'), { ssr: false });

const ask: Record<LanguageEnum, string> = {
  en: 'Ask AI', zh: '问 AI', 'zh-hant': '詢問 AI', ja: 'AI に質問', ko: 'AI에게 묻기',
  fr: 'Demander à l’IA', de: 'KI fragen', es: 'Preguntar a la IA', it: 'Chiedi all’IA',
  pt: 'Pergunte à IA', ru: 'Спросить ИИ', id: 'Tanya AI', ar: 'اسأل الذكاء الاصطناعي',
};

export default function InkeepChatButtonContainer() {
  const [open, setOpen] = useState(false);
  const { state: { locale } } = useStore();
  const label = ask[locale] || ask.en;
  return <>
    <button type="button" className={styles.inkeepChatButton} id="inkeep-chat-button" onClick={() => setOpen(true)}
      aria-haspopup="dialog" aria-label={label} title={label}>
      <img className={styles.brandIcon} src={icon.src} alt="" width={22} height={22} />
      <span className={styles.fullLabel}>{label}</span>
      <span className={styles.compactLabel} dir="ltr" aria-hidden="true">
        <Sparkles size={14} strokeWidth={2} />
        AI
      </span>
    </button>
    {open && <Chat isOpen={open} onOpenChange={setOpen} />}
  </>;
}

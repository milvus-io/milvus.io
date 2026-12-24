import { ArrowRight, TriangleAlert } from 'lucide-react';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import type { LanguageEnum } from '@/types/localization';

const advisory = '/blog/pymilvus-3-0-6-security-advisory.md';

// Label, message, link text.
const notices: Record<LanguageEnum, [string, string, string]> = {
  en: ['Security advisory',
    'PyMilvus (Python SDK) 3.0.6 and 3.1.0rc122 contained malicious code. If you installed either version, upgrade to 3.0.7.',
    'Read the advisory'],
  zh: ['安全公告',
    'PyMilvus（Python SDK）3.0.6 和 3.1.0rc122 版本含有恶意代码。如果您安装过其中任一版本，请升级到 3.0.7。',
    '查看公告'],
  'zh-hant': ['安全公告',
    'PyMilvus（Python SDK）3.0.6 和 3.1.0rc122 版本含有惡意程式碼。如果您安裝過其中任一版本，請升級至 3.0.7。',
    '查看公告'],
  ja: ['セキュリティ情報',
    'PyMilvus（Python SDK）3.0.6 および 3.1.0rc122 に悪意のあるコードが含まれていました。いずれかをインストールした場合は、3.0.7 にアップグレードしてください。',
    '詳細を見る'],
  ko: ['보안 공지',
    'PyMilvus(Python SDK) 3.0.6 및 3.1.0rc122에 악성 코드가 포함되어 있었습니다. 두 버전 중 하나라도 설치했다면 3.0.7로 업그레이드하세요.',
    '공지 보기'],
  fr: ['Avis de sécurité',
    'Les versions 3.0.6 et 3.1.0rc122 de PyMilvus (SDK Python) contenaient du code malveillant. Si vous avez installé l’une d’elles, passez à la version 3.0.7.',
    'Lire l’avis'],
  de: ['Sicherheitshinweis',
    'PyMilvus (Python-SDK) 3.0.6 und 3.1.0rc122 enthielten Schadcode. Wenn Sie eine dieser Versionen installiert haben, aktualisieren Sie auf 3.0.7.',
    'Hinweis lesen'],
  es: ['Aviso de seguridad',
    'Las versiones 3.0.6 y 3.1.0rc122 de PyMilvus (SDK de Python) contenían código malicioso. Si instaló alguna de ellas, actualice a la 3.0.7.',
    'Leer el aviso'],
  it: ['Avviso di sicurezza',
    'Le versioni 3.0.6 e 3.1.0rc122 di PyMilvus (SDK Python) contenevano codice dannoso. Se hai installato una di queste versioni, aggiorna alla 3.0.7.',
    'Leggi l’avviso'],
  pt: ['Aviso de segurança',
    'As versões 3.0.6 e 3.1.0rc122 do PyMilvus (SDK Python) continham código malicioso. Se você instalou alguma delas, atualize para a 3.0.7.',
    'Ler o aviso'],
  ru: ['Уведомление о безопасности',
    'Версии PyMilvus (Python SDK) 3.0.6 и 3.1.0rc122 содержали вредоносный код. Если вы устанавливали одну из них, обновитесь до 3.0.7.',
    'Подробнее'],
  id: ['Peringatan keamanan',
    'PyMilvus (Python SDK) 3.0.6 dan 3.1.0rc122 mengandung kode berbahaya. Jika Anda pernah menginstal salah satunya, perbarui ke 3.0.7.',
    'Baca peringatan'],
  ar: ['تنبيه أمني',
    'احتوى الإصداران 3.0.6 و3.1.0rc122 من PyMilvus (حزمة Python SDK) على تعليمات برمجية ضارة. إذا ثبّتَّ أيًّا منهما، فقم بالترقية إلى الإصدار 3.0.7.',
    'قراءة التنبيه'],
};

// data-nosnippet keeps this text out of the search result snippet of every page.
export default function SecurityNotice() {
  const { locale, getLocalePath } = useGlobalLocale();
  const [label, message, link] = notices[locale];
  return <aside className="mv-security" aria-label={label}>
    <div data-nosnippet>
      <TriangleAlert size={16} aria-hidden="true" />
      <p><strong>{label}</strong> {message}{' '}
        <a href={getLocalePath(advisory)}>{link}<ArrowRight size={14} aria-hidden="true" /></a>
      </p>
    </div>
  </aside>;
}

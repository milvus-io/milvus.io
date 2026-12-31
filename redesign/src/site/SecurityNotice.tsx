import { ArrowRight, TriangleAlert } from 'lucide-react';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import type { LanguageEnum } from '@/types/localization';

const dockerAdvisory = '/blog/milvus-docker-images-security-advisory.md';
const pythonAdvisory = '/blog/pymilvus-3-0-6-security-advisory.md';

const notices: Record<LanguageEnum, [label: string, docker: string, python: string]> = {
  en: ['Security advisories',
    'Six Docker images tagged latest are under investigation. Check digests',
    'PyMilvus 3.0.6 and 3.1.0rc122 contained malicious code. Upgrade to 3.0.7'],
  zh: ['安全公告',
    '6 个标记为 latest 的 Docker 镜像正在调查中，请核对摘要',
    'PyMilvus 3.0.6 和 3.1.0rc122 含有恶意代码，请升级至 3.0.7'],
  'zh-hant': ['安全公告',
    '6 個標記為 latest 的 Docker 映像檔正在調查中，請核對摘要',
    'PyMilvus 3.0.6 和 3.1.0rc122 含有惡意程式碼，請升級至 3.0.7'],
  ja: ['セキュリティ情報',
    '調査中の latest タグ付き Docker イメージ 6 件をご確認ください',
    'PyMilvus 3.0.6 と 3.1.0rc122 に悪意のあるコードが含まれていました。3.0.7 に更新してください'],
  ko: ['보안 공지',
    '조사 중인 latest 태그의 Docker 이미지 6개를 확인하세요',
    'PyMilvus 3.0.6 및 3.1.0rc122에 악성 코드가 포함되어 있었습니다. 3.0.7로 업그레이드하세요'],
  fr: ['Avis de sécurité',
    'Vérifiez les six images Docker portant le tag latest en cours d’investigation',
    'PyMilvus 3.0.6 et 3.1.0rc122 contenaient du code malveillant. Passez à la version 3.0.7'],
  de: ['Sicherheitshinweise',
    'Sechs Docker-Images mit dem Tag latest werden untersucht. Prüfen Sie die Digests',
    'PyMilvus 3.0.6 und 3.1.0rc122 enthielten Schadcode. Aktualisieren Sie auf 3.0.7'],
  es: ['Avisos de seguridad',
    'Comprueba las seis imágenes de Docker con la etiqueta latest bajo investigación',
    'PyMilvus 3.0.6 y 3.1.0rc122 contenían código malicioso. Actualiza a la versión 3.0.7'],
  it: ['Avvisi di sicurezza',
    'Verifica le sei immagini Docker con il tag latest oggetto di indagine',
    'PyMilvus 3.0.6 e 3.1.0rc122 contenevano codice dannoso. Aggiorna alla versione 3.0.7'],
  pt: ['Avisos de segurança',
    'Confira as seis imagens Docker com a tag latest em investigação',
    'PyMilvus 3.0.6 e 3.1.0rc122 continham código malicioso. Atualize para a versão 3.0.7'],
  ru: ['Уведомления о безопасности',
    'Проверьте шесть образов Docker с тегом latest, по которым идёт расследование',
    'PyMilvus 3.0.6 и 3.1.0rc122 содержали вредоносный код. Обновите до версии 3.0.7'],
  id: ['Peringatan keamanan',
    'Periksa enam image Docker bertag latest yang sedang diselidiki',
    'PyMilvus 3.0.6 dan 3.1.0rc122 mengandung kode berbahaya. Perbarui ke versi 3.0.7'],
  ar: ['تنبيهات أمنية',
    'تحقق من ست صور Docker تحمل الوسم latest وتخضع للتحقيق',
    'احتوى الإصداران 3.0.6 و3.1.0rc122 من PyMilvus على تعليمات برمجية ضارة. حدّث إلى الإصدار 3.0.7'],
};

// data-nosnippet keeps these notices out of search result snippets.
export default function SecurityNotice() {
  const { locale, getLocalePath } = useGlobalLocale();
  const [label, docker, python] = notices[locale];
  return <aside className="mv-security" aria-label={label}>
    <div data-nosnippet>
      <TriangleAlert size={16} aria-hidden="true" />
      <div className="mv-security-links">
        <strong>{label}</strong>
        <a href={getLocalePath(dockerAdvisory)}>{docker}<ArrowRight size={14} aria-hidden="true" /></a>
        <a href={getLocalePath(pythonAdvisory)}>{python}<ArrowRight size={14} aria-hidden="true" /></a>
      </div>
    </div>
  </aside>;
}

import { ArrowRight, TriangleAlert } from 'lucide-react';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import type { LanguageEnum } from '@/types/localization';

const dockerAdvisory = '/blog/milvus-docker-images-security-advisory.md';
const pythonAdvisory = '/blog/pymilvus-3-0-6-security-advisory.md';

const notices: Record<LanguageEnum, [label: string, docker: string, python: string]> = {
  en: ['Security advisories',
    'Used a Milvus Docker image tagged “latest” Dec 22–31, 2026? Check for credential exposure',
    'PyMilvus 3.0.6 and 3.1.0rc122 contained malicious code. Upgrade to 3.0.7'],
  zh: ['安全公告',
    '2026 年 12 月 22–31 日用过 Milvus 的 latest 镜像吗？请排查凭据泄露风险',
    'PyMilvus 3.0.6 和 3.1.0rc122 含有恶意代码，请升级至 3.0.7'],
  'zh-hant': ['安全公告',
    '2026 年 12 月 22 至 31 日用過 Milvus 的 latest 映像檔嗎？請檢查憑證外洩風險',
    'PyMilvus 3.0.6 和 3.1.0rc122 含有惡意程式碼，請升級至 3.0.7'],
  ja: ['セキュリティ情報',
    '2026年12月22〜31日に Milvus の latest イメージを使用した場合は、認証情報の漏えいリスクをご確認ください',
    'PyMilvus 3.0.6 と 3.1.0rc122 に悪意のあるコードが含まれていました。3.0.7 に更新してください'],
  ko: ['보안 공지',
    '2026년 12월 22~31일에 Milvus latest 이미지를 사용했다면 인증 정보 노출 여부를 확인하세요',
    'PyMilvus 3.0.6 및 3.1.0rc122에 악성 코드가 포함되어 있었습니다. 3.0.7로 업그레이드하세요'],
  fr: ['Avis de sécurité',
    'Vous avez utilisé une image Milvus avec le tag « latest » du 22 au 31 décembre 2026 ? Vérifiez si vos identifiants ont pu être exposés',
    'PyMilvus 3.0.6 et 3.1.0rc122 contenaient du code malveillant. Passez à la version 3.0.7'],
  de: ['Sicherheitshinweise',
    'Vom 22. bis 31. Dezember 2026 ein Milvus-Image mit dem Tag „latest“ verwendet? Prüfen Sie, ob Zugangsdaten offengelegt wurden',
    'PyMilvus 3.0.6 und 3.1.0rc122 enthielten Schadcode. Aktualisieren Sie auf 3.0.7'],
  es: ['Avisos de seguridad',
    '¿Usaste una imagen de Milvus con la etiqueta «latest» del 22 al 31 de diciembre de 2026? Comprueba si tus credenciales pudieron quedar expuestas',
    'PyMilvus 3.0.6 y 3.1.0rc122 contenían código malicioso. Actualiza a la versión 3.0.7'],
  it: ['Avvisi di sicurezza',
    'Hai usato un’immagine Milvus con il tag «latest» dal 22 al 31 dicembre 2026? Verifica se le credenziali possono essere state esposte',
    'PyMilvus 3.0.6 e 3.1.0rc122 contenevano codice dannoso. Aggiorna alla versione 3.0.7'],
  pt: ['Avisos de segurança',
    'Usou uma imagem do Milvus com a tag “latest” entre 22 e 31 de dezembro de 2026? Verifique se suas credenciais podem ter sido expostas',
    'PyMilvus 3.0.6 e 3.1.0rc122 continham código malicioso. Atualize para a versão 3.0.7'],
  ru: ['Уведомления о безопасности',
    'Использовали образ Milvus с тегом latest с 22 по 31 декабря 2026 года? Проверьте риск утечки учётных данных',
    'PyMilvus 3.0.6 и 3.1.0rc122 содержали вредоносный код. Обновите до версии 3.0.7'],
  id: ['Peringatan keamanan',
    'Menggunakan image Milvus dengan tag latest pada 22–31 Desember 2026? Periksa risiko kebocoran kredensial',
    'PyMilvus 3.0.6 dan 3.1.0rc122 mengandung kode berbahaya. Perbarui ke versi 3.0.7'],
  ar: ['تنبيهات أمنية',
    'هل استخدمت صورة Milvus بالوسم latest بين 22 و31 ديسمبر 2026؟ تحقّق من احتمال انكشاف بيانات الاعتماد',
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

import { ArrowRight, TriangleAlert } from 'lucide-react';
import { useGlobalLocale } from '@/hooks/use-global-locale';
import type { LanguageEnum } from '@/types/localization';

const dockerAdvisory = '/blog/milvus-docker-images-security-advisory.md';
const pythonAdvisory = '/blog/pymilvus-3-0-6-security-advisory.md';

const notices: Record<LanguageEnum, [label: string, docker: string, python: string]> = {
  en: ['Security advisories',
    'Used a Milvus “latest” Docker image from Dec 22 to 31? Check it and rotate credentials. No action needed if you used only official version tags',
    'PyMilvus 3.0.6 and 3.1.0rc122 contained malicious code. Upgrade to 3.0.7'],
  zh: ['安全公告',
    '12 月 22 日至 31 日用过 Milvus 的 latest 镜像吗？请立即排查并轮换凭据。只用官方版本号标签的用户无需操作',
    'PyMilvus 3.0.6 和 3.1.0rc122 含有恶意代码，请升级至 3.0.7'],
  'zh-hant': ['安全公告',
    '12 月 22 日至 31 日用過 Milvus 的 latest 映像檔嗎？請立即檢查並輪換憑證。僅使用官方版本號標籤的使用者無須處理',
    'PyMilvus 3.0.6 和 3.1.0rc122 含有惡意程式碼，請升級至 3.0.7'],
  ja: ['セキュリティ情報',
    '12月22日〜31日に Milvus の latest イメージを使用した場合は、確認のうえ認証情報を更新してください。公式のバージョンタグのみの場合は対応不要です',
    'PyMilvus 3.0.6 と 3.1.0rc122 に悪意のあるコードが含まれていました。3.0.7 に更新してください'],
  ko: ['보안 공지',
    '12월 22일~31일에 Milvus latest 이미지를 사용했다면 확인 후 인증 정보를 교체하세요. 공식 버전 태그만 사용한 경우 조치가 필요 없습니다',
    'PyMilvus 3.0.6 및 3.1.0rc122에 악성 코드가 포함되어 있었습니다. 3.0.7로 업그레이드하세요'],
  fr: ['Avis de sécurité',
    'Image Milvus latest utilisée entre le 22 et le 31 décembre ? Vérifiez-la et renouvelez vos identifiants. Aucune action si vous avez utilisé uniquement des tags de version officiels',
    'PyMilvus 3.0.6 et 3.1.0rc122 contenaient du code malveillant. Passez à la version 3.0.7'],
  de: ['Sicherheitshinweise',
    'Vom 22. bis 31. Dezember ein Milvus-Image mit dem Tag latest verwendet? Prüfen Sie es und erneuern Sie Ihre Zugangsdaten. Wer nur offizielle Versionstags verwendet hat, muss nichts tun',
    'PyMilvus 3.0.6 und 3.1.0rc122 enthielten Schadcode. Aktualisieren Sie auf 3.0.7'],
  es: ['Avisos de seguridad',
    '¿Usaste una imagen latest de Milvus entre el 22 y el 31 de diciembre? Compruébala y cambia tus credenciales. Si solo usaste etiquetas de versión oficiales, no necesitas hacer nada',
    'PyMilvus 3.0.6 y 3.1.0rc122 contenían código malicioso. Actualiza a la versión 3.0.7'],
  it: ['Avvisi di sicurezza',
    'Hai usato un’immagine latest di Milvus dal 22 al 31 dicembre? Verificala e sostituisci le credenziali. Nessuna azione se hai usato solo tag di versione ufficiali',
    'PyMilvus 3.0.6 e 3.1.0rc122 contenevano codice dannoso. Aggiorna alla versione 3.0.7'],
  pt: ['Avisos de segurança',
    'Usou uma imagem latest do Milvus entre 22 e 31 de dezembro? Verifique-a e troque suas credenciais. Se usou apenas tags de versão oficiais, nenhuma ação é necessária',
    'PyMilvus 3.0.6 e 3.1.0rc122 continham código malicioso. Atualize para a versão 3.0.7'],
  ru: ['Уведомления о безопасности',
    'Использовали образ Milvus с тегом latest с 22 по 31 декабря? Проверьте его и смените учётные данные. Если вы использовали только официальные теги версий, никаких действий не требуется',
    'PyMilvus 3.0.6 и 3.1.0rc122 содержали вредоносный код. Обновите до версии 3.0.7'],
  id: ['Peringatan keamanan',
    'Memakai image latest Milvus pada 22–31 Desember? Periksa dan ganti kredensial Anda. Jika hanya memakai tag versi resmi, Anda tidak perlu bertindak',
    'PyMilvus 3.0.6 dan 3.1.0rc122 mengandung kode berbahaya. Perbarui ke versi 3.0.7'],
  ar: ['تنبيهات أمنية',
    'هل استخدمت صورة Milvus بالوسم latest بين 22 و31 ديسمبر؟ تحقق منها وغيّر بيانات الاعتماد. لا يلزم اتخاذ إجراء إذا استخدمت وسوم الإصدارات الرسمية فقط',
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

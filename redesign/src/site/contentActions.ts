import type { LanguageEnum } from '@/types/localization';

type Labels = [link: string, code: string, yes: string, no: string];

export const labels: Record<LanguageEnum, Labels> = {
  en: ['Copy section link', 'Copy code', 'Helpful', 'Not helpful'],
  zh: ['复制章节链接', '复制代码', '有帮助', '没有帮助'],
  'zh-hant': ['複製章節連結', '複製程式碼', '有幫助', '沒有幫助'],
  ja: ['セクションのリンクをコピー', 'コードをコピー', '役に立った', '役に立たなかった'],
  ko: ['섹션 링크 복사', '코드 복사', '도움이 됨', '도움이 안 됨'],
  fr: ['Copier le lien de la section', 'Copier le code', 'Utile', 'Inutile'],
  de: ['Abschnittslink kopieren', 'Code kopieren', 'Hilfreich', 'Nicht hilfreich'],
  es: ['Copiar enlace de la sección', 'Copiar código', 'Útil', 'No es útil'],
  it: ['Copia link alla sezione', 'Copia codice', 'Utile', 'Non utile'],
  pt: ['Copiar link da seção', 'Copiar código', 'Útil', 'Não foi útil'],
  ru: ['Скопировать ссылку на раздел', 'Скопировать код', 'Полезно', 'Не помогло'],
  id: ['Salin tautan bagian', 'Salin kode', 'Membantu', 'Tidak membantu'],
  ar: ['نسخ رابط القسم', 'نسخ الكود', 'مفيد', 'غير مفيد'],
};

const compatibleWith: Record<LanguageEnum, string> = {
  en: 'Compatible with $1', zh: '兼容 $1', 'zh-hant': '相容於 $1',
  ja: '$1 対応', ko: '$1 호환', fr: 'Compatible avec $1',
  de: 'Kompatibel mit $1', es: 'Compatible con $1', it: 'Compatibile con $1',
  pt: 'Compatível com $1', ru: 'Совместимо с $1', id: 'Kompatibel dengan $1',
  ar: 'متوافق مع $1',
};

// The Markdown renderer hardcodes English and inline colors. Keep the version
// and its copy button together when a long heading wraps.
export function formatDocHeadings(html: string, locale: string) {
  const caption = compatibleWith[locale as LanguageEnum] || compatibleWith.en;
  return html.replace(
    /<span class="beta-tag"[^>]*>Compatible with (Milvus [^<]+)<\/span>(\s*<button\b[^>]*class="anchor-icon"[^>]*>[\s\S]*?<\/button>)?/g,
    (_, version, anchor = '') => {
      const label = caption.replace('$1', () => `<bdi dir="ltr">${version}</bdi>`);
      return `<span class="doc-version"><span class="beta-tag" translate="no">${label}</span>${anchor}</span>`;
    }
  );
}

// Imported Markdown contains empty icon buttons. Name them before hydration,
// leaving existing labels and the click handlers' data attributes intact.
export function labelContentActions(html: string, locale: string) {
  const [link, code] = labels[locale as LanguageEnum] || labels.en;
  return html.replace(/<button\b[^>]*>/gi, tag => {
    if (/\saria-label(?:ledby)?=/i.test(tag)) return tag;
    const kind = tag.match(/\sclass=["'](anchor-icon|copy-code-btn)["']/)?.[1];
    if (!kind) return tag;
    return tag.slice(0, -1) + ' aria-label="' + (kind === 'anchor-icon' ? link : code) + '">';
  });
}

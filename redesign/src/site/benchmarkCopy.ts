import type { LanguageEnum } from '@/types/localization';

export type BenchmarkCopy = {
  heading: string;
  dataset: string;
  budget: string;
  system: string;
  configuration: string;
  details: string;
  recall: string;
  signup: string;
  setup: string;
};

// Only the current locale is included in the homepage props.
export const benchmarkCopy: Record<LanguageEnum, BenchmarkCopy> = {
  en: {
    heading: 'Vector search performance', dataset: 'Dataset', budget: '$1,000/month',
    system: 'System', recall: 'Recall', signup: 'Sign up',
    configuration: 'Configuration', details: 'Test details',
    setup: 'Highest-QPS configuration for each system on the selected dataset. P99 latency and recall are from the same run.',
  },
  zh: {
    heading: '向量检索性能对比', dataset: '数据集', budget: '每月 1,000 美元',
    system: '数据库', recall: '召回率', signup: '注册',
    configuration: '测试配置', details: '测试配置与说明',
    setup: '每个系统取所选数据集上 QPS 最高的配置，P99 延迟与召回率均来自同一次测试。',
  },
  'zh-hant': {
    heading: '向量搜尋效能比較', dataset: '資料集', budget: '每月 1,000 美元',
    system: '資料庫', recall: '召回率', signup: '註冊',
    configuration: '測試配置', details: '測試配置與說明',
    setup: '各系統均採用所選資料集上 QPS 最高的設定，P99 延遲與召回率來自同一次測試。',
  },
  ja: {
    heading: 'ベクトル検索の性能比較', dataset: 'データセット', budget: '月額 1,000 米ドル',
    system: 'システム', recall: '再現率', signup: '登録',
    configuration: '構成', details: 'テスト詳細',
    setup: '選択したデータセットで各システムの QPS が最も高かった構成を表示しています。P99 レイテンシと再現率は同じ測定時の値です。',
  },
  ko: {
    heading: '벡터 검색 성능 비교', dataset: '데이터 세트', budget: '월 1,000달러',
    system: '시스템', recall: '재현율', signup: '가입',
    configuration: '구성', details: '테스트 상세 정보',
    setup: '선택한 데이터 세트에서 시스템별로 QPS가 가장 높은 구성과 같은 테스트의 P99 지연 시간 및 재현율을 표시합니다.',
  },
  de: {
    heading: 'Leistung der Vektorsuche', dataset: 'Datensatz', budget: '1.000 USD pro Monat',
    system: 'System', recall: 'Recall', signup: 'Registrieren',
    configuration: 'Konfiguration', details: 'Testdetails',
    setup: 'Pro System zeigen wir die Konfiguration mit den meisten Abfragen pro Sekunde für diesen Datensatz. P99-Latenz und Recall stammen aus demselben Testlauf.',
  },
  fr: {
    heading: 'Performances de la recherche vectorielle', dataset: 'Jeu de données', budget: '1 000 USD par mois',
    system: 'Système', recall: 'Rappel', signup: 'S’inscrire',
    configuration: 'Configuration', details: 'Détails du test',
    setup: 'Pour chaque système, la configuration au débit le plus élevé sur ce jeu de données est retenue. La latence P99 et le rappel proviennent du même test.',
  },
  es: {
    heading: 'Rendimiento de la búsqueda vectorial', dataset: 'Conjunto de datos', budget: '1.000 USD al mes',
    system: 'Sistema', recall: 'Recall', signup: 'Registrarse',
    configuration: 'Configuración', details: 'Datos de la prueba',
    setup: 'Se muestra la configuración con más QPS de cada sistema para este conjunto de datos. La latencia P99 y el recall proceden de la misma prueba.',
  },
  it: {
    heading: 'Prestazioni della ricerca vettoriale', dataset: 'Set di dati', budget: '1.000 USD al mese',
    system: 'Sistema', recall: 'Recall', signup: 'Registrati',
    configuration: 'Configurazione', details: 'Dettagli del test',
    setup: 'Per ogni sistema è indicata la configurazione con il QPS più alto sul set di dati selezionato. Latenza P99 e recall provengono dallo stesso test.',
  },
  pt: {
    heading: 'Desempenho da busca vetorial', dataset: 'Conjunto de dados', budget: 'US$ 1.000 por mês',
    system: 'Sistema', recall: 'Recall', signup: 'Cadastro',
    configuration: 'Configuração', details: 'Detalhes do teste',
    setup: 'Para cada sistema, mostramos a configuração com mais QPS no conjunto de dados selecionado. A latência P99 e o recall vêm do mesmo teste.',
  },
  id: {
    heading: 'Performa pencarian vektor', dataset: 'Set data', budget: 'US$1.000 per bulan',
    system: 'Sistem', recall: 'Recall', signup: 'Daftar',
    configuration: 'Konfigurasi', details: 'Detail pengujian',
    setup: 'Setiap sistem memakai konfigurasi dengan QPS tertinggi untuk set data yang dipilih. Latensi P99 dan recall berasal dari pengujian yang sama.',
  },
  ru: {
    heading: 'Скорость векторного поиска', dataset: 'Набор данных', budget: '1 000 долл. США в месяц',
    system: 'Система', recall: 'Полнота', signup: 'Регистрация',
    configuration: 'Конфигурация', details: 'Условия теста',
    setup: 'Для каждой системы выбрана конфигурация с наибольшим QPS на этом наборе данных. Задержка P99 и полнота получены в том же тесте.',
  },
  ar: {
    heading: 'أداء البحث المتجهي', dataset: 'مجموعة البيانات', budget: '1,000 دولار شهريًا',
    system: 'النظام', recall: 'الاسترجاع', signup: 'التسجيل',
    configuration: 'الإعدادات', details: 'تفاصيل الاختبار',
    setup: 'نعرض لكل نظام الإعداد الذي حقق أعلى عدد من الاستعلامات في الثانية على البيانات المختارة. زمن الاستجابة P99 والاسترجاع من الاختبار نفسه.',
  },
};

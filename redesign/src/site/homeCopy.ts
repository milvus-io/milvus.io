import type { LanguageEnum } from '@/types/localization';

type HomeCopy = {
  intro: string;
  announcements: [previous: string, next: string];
  release: string;
  cloudOffer: string;
  start: string;
  deploy: string;
  guides: string;
  basicSearch: string;
  deployments: { standalone: string; distributed: string; cloud: string };
};

export const homeCopy: Record<LanguageEnum, HomeCopy> = {
  en: {
    intro: 'Milvus is an open-source vector database built for GenAI applications. Search tens of billions of vectors at high speed.',
    announcements: ['Previous announcement', 'Next announcement'],
    release: 'Search your data lake',
    cloudOffer: 'Try fully managed Milvus for free',
    start: 'How vector search works',
    deploy: 'Run Milvus anywhere',
    guides: 'Milvus developer guides',
    basicSearch: 'Vector search basics',
    deployments: {
      standalone: 'Run Milvus on one machine with Docker.',
      distributed: 'Scale across a Kubernetes cluster.',
      cloud: 'Let Zilliz manage your Milvus deployment.',
    },
  },
  zh: {
    intro: 'Milvus 是专为生成式 AI 应用打造的开源向量数据库，支持在数百亿条向量中快速检索。',
    announcements: ['上一条公告', '下一条公告'],
    release: '直接检索数据湖中的向量',
    cloudOffer: '免费试用全托管 Milvus',
    start: '向量搜索如何找到相似结果',
    deploy: '如何部署 Milvus',
    guides: 'Milvus 开发指南',
    basicSearch: '向量搜索入门',
    deployments: {
      standalone: '用 Docker 在单台机器上运行 Milvus。',
      distributed: '在 Kubernetes 集群中按需扩容。',
      cloud: '由 Zilliz 负责部署和运维 Milvus。',
    },
  },
  'zh-hant': {
    intro: 'Milvus 是專為生成式 AI 應用打造的開源向量資料庫，能從數百億筆向量中快速搜尋。',
    announcements: ['上一則公告', '下一則公告'],
    release: '直接搜尋資料湖中的向量',
    cloudOffer: '免費試用全託管 Milvus',
    start: '向量搜尋如何找出相似結果',
    deploy: '如何部署 Milvus',
    guides: 'Milvus 開發指南',
    basicSearch: '向量搜尋入門',
    deployments: {
      standalone: '用 Docker 在單機上執行 Milvus。',
      distributed: '在 Kubernetes 叢集中依需求擴充。',
      cloud: '由 Zilliz 負責部署與維運 Milvus。',
    },
  },
  ja: {
    intro: 'Milvus は生成 AI アプリ向けのオープンソースのベクトルデータベースです。数百億件のベクトルを高速に検索できます。',
    announcements: ['前のお知らせ', '次のお知らせ'],
    release: 'データレイクを直接検索',
    cloudOffer: 'フルマネージドの Milvus を無料で試す',
    start: '初めてのベクトル検索',
    deploy: 'デプロイ方法を選ぶ',
    guides: '開発ガイド',
    basicSearch: 'ベクトル検索の基本',
    deployments: {
      standalone: 'Docker を使って 1 台のマシンで実行できます。',
      distributed: 'Kubernetes クラスターで規模を拡張できます。',
      cloud: 'Milvus の導入と運用を Zilliz に任せられます。',
    },
  },
  ko: {
    intro: 'Milvus는 생성형 AI 애플리케이션을 위한 오픈 소스 벡터 데이터베이스입니다. 수백억 개의 벡터를 빠르게 검색할 수 있습니다.',
    announcements: ['이전 공지', '다음 공지'],
    release: '데이터 레이크에서 바로 검색',
    cloudOffer: '완전 관리형 Milvus 무료 체험',
    start: '첫 벡터 검색',
    deploy: '배포 방식 선택',
    guides: '개발 가이드',
    basicSearch: '벡터 검색 기초',
    deployments: {
      standalone: 'Docker로 한 대의 서버에서 실행하세요.',
      distributed: 'Kubernetes 클러스터에서 확장하세요.',
      cloud: 'Milvus 배포와 운영을 Zilliz에 맡기세요.',
    },
  },
  de: {
    intro: 'Milvus ist eine Open-Source-Vektordatenbank für generative KI. Sie ermöglicht schnelle Suchen in mehreren zehn Milliarden Vektoren.',
    announcements: ['Vorherige Meldung', 'Nächste Meldung'],
    release: 'Im Data Lake suchen',
    cloudOffer: 'Vollständig verwaltetes Milvus kostenlos testen',
    start: 'Ihre erste Vektorsuche',
    deploy: 'Milvus überall einsetzen',
    guides: 'Anleitungen',
    basicSearch: 'Grundlagen der Vektorsuche',
    deployments: {
      standalone: 'Milvus mit Docker auf einem Rechner betreiben.',
      distributed: 'Über einen Kubernetes-Cluster skalieren.',
      cloud: 'Zilliz übernimmt den Betrieb von Milvus.',
    },
  },
  es: {
    intro: 'Milvus es una base de datos vectorial de código abierto para aplicaciones de IA generativa. Busca rápidamente entre decenas de miles de millones de vectores.',
    announcements: ['Anuncio anterior', 'Anuncio siguiente'],
    release: 'Busca en tu lago de datos',
    cloudOffer: 'Prueba gratis Milvus totalmente gestionado',
    start: 'Tu primera búsqueda vectorial',
    deploy: 'Dónde ejecutar Milvus',
    guides: 'Explora las guías',
    basicSearch: 'Fundamentos de la búsqueda vectorial',
    deployments: {
      standalone: 'Ejecuta Milvus en una máquina con Docker.',
      distributed: 'Escala en un clúster de Kubernetes.',
      cloud: 'Deja que Zilliz gestione tu despliegue de Milvus.',
    },
  },
  fr: {
    intro: 'Milvus est une base de données vectorielle open source pour l’IA générative. Recherchez rapidement parmi des dizaines de milliards de vecteurs.',
    announcements: ['Annonce précédente', 'Annonce suivante'],
    release: 'Explorer le lac de données',
    cloudOffer: 'Essayez gratuitement Milvus entièrement géré',
    start: 'Votre première recherche vectorielle',
    deploy: 'Déployer Milvus partout',
    guides: 'Découvrir les guides',
    basicSearch: 'Les bases de la recherche vectorielle',
    deployments: {
      standalone: 'Exécutez Milvus sur une machine avec Docker.',
      distributed: 'Adaptez la capacité de votre cluster Kubernetes.',
      cloud: 'Confiez la gestion de Milvus à Zilliz.',
    },
  },
  it: {
    intro: 'Milvus è un database vettoriale open source per applicazioni di IA generativa. Esegui ricerche rapide tra decine di miliardi di vettori.',
    announcements: ['Annuncio precedente', 'Annuncio successivo'],
    release: 'Cerca nel data lake',
    cloudOffer: 'Prova gratis Milvus completamente gestito',
    start: 'La tua prima ricerca vettoriale',
    deploy: 'Esegui Milvus ovunque',
    guides: 'Esplora le guide',
    basicSearch: 'Nozioni di base sulla ricerca vettoriale',
    deployments: {
      standalone: 'Esegui Milvus su una macchina con Docker.',
      distributed: 'Scala su un cluster Kubernetes.',
      cloud: 'Affida la gestione di Milvus a Zilliz.',
    },
  },
  pt: {
    intro: 'O Milvus é um banco de dados vetorial de código aberto para aplicações de IA generativa. Faça buscas rápidas em dezenas de bilhões de vetores.',
    announcements: ['Anúncio anterior', 'Próximo anúncio'],
    release: 'Busque no data lake',
    cloudOffer: 'Experimente grátis o Milvus totalmente gerenciado',
    start: 'Sua primeira busca vetorial',
    deploy: 'Execute o Milvus em qualquer lugar',
    guides: 'Explore os guias',
    basicSearch: 'Fundamentos da busca vetorial',
    deployments: {
      standalone: 'Execute o Milvus em uma máquina com Docker.',
      distributed: 'Escale em um cluster Kubernetes.',
      cloud: 'Deixe a Zilliz gerenciar sua implantação do Milvus.',
    },
  },
  ru: {
    intro: 'Milvus — векторная база данных с открытым исходным кодом для приложений генеративного ИИ. Она обеспечивает быстрый поиск по десяткам миллиардов векторов.',
    announcements: ['Предыдущее объявление', 'Следующее объявление'],
    release: 'Поиск в озере данных',
    cloudOffer: 'Попробуйте управляемый Milvus бесплатно',
    start: 'Первый векторный поиск',
    deploy: 'Варианты развёртывания',
    guides: 'Руководства',
    basicSearch: 'Основы векторного поиска',
    deployments: {
      standalone: 'Запустите Milvus на одной машине с Docker.',
      distributed: 'Масштабируйте Milvus в кластере Kubernetes.',
      cloud: 'Доверьте управление Milvus команде Zilliz.',
    },
  },
  id: {
    intro: 'Milvus adalah basis data vektor sumber terbuka untuk aplikasi AI generatif. Telusuri puluhan miliar vektor dengan cepat.',
    announcements: ['Pengumuman sebelumnya', 'Pengumuman berikutnya'],
    release: 'Cari di data lake',
    cloudOffer: 'Coba Milvus terkelola secara gratis',
    start: 'Pencarian vektor pertama Anda',
    deploy: 'Jalankan Milvus di mana saja',
    guides: 'Jelajahi panduan',
    basicSearch: 'Dasar pencarian vektor',
    deployments: {
      standalone: 'Jalankan Milvus di satu mesin dengan Docker.',
      distributed: 'Tingkatkan kapasitas di klaster Kubernetes.',
      cloud: 'Serahkan pengelolaan Milvus kepada Zilliz.',
    },
  },
  ar: {
    intro: 'Milvus قاعدة بيانات متجهية مفتوحة المصدر لتطبيقات الذكاء الاصطناعي التوليدي. تتيح لك البحث بسرعة في عشرات المليارات من المتجهات.',
    announcements: ['الإعلان السابق', 'الإعلان التالي'],
    release: 'البحث في بحيرة البيانات',
    cloudOffer: 'جرّب Milvus المُدار بالكامل مجانًا',
    start: 'أول بحث متجهي لك',
    deploy: 'شغّل Milvus في أي مكان',
    guides: 'استكشف الأدلة',
    basicSearch: 'أساسيات البحث المتجهي',
    deployments: {
      standalone: 'شغّل Milvus على جهاز واحد باستخدام Docker.',
      distributed: 'وسّع النطاق عبر عنقود Kubernetes.',
      cloud: 'اترك إدارة Milvus لفريق Zilliz.',
    },
  },
};

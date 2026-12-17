import type { LanguageEnum } from '@/types/localization';

type HomeCopy = {
  intro: string;
  release: string;
  start: string;
  deploy: string;
  guides: string;
  basicSearch: string;
  deployments: { standalone: string; distributed: string; cloud: string };
};

export const homeCopy: Record<LanguageEnum, HomeCopy> = {
  en: {
    intro: 'Milvus searches by meaning. Retrieve passages for RAG even when the question and the text use different words, or find similar products with a single photo.',
    release: 'Search your data lake',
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
    intro: '即使提问和原文用词不同，Milvus 也能按语义找到相关段落，为 AI 问答提供依据。你还可以用一张照片，从海量商品中搜出相似款。',
    release: '直接检索数据湖中的向量',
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
    intro: '即使提問與原文的用詞不同，Milvus 也能依語意找到相關段落，為 AI 問答提供依據。你也可以用一張照片，從大量商品中找出相似款。',
    release: '直接搜尋資料湖中的向量',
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
    intro: '質問と文書で表現が異なっても、Milvus のセマンティック検索なら RAG に必要な箇所を見つけられます。写真から似た商品を探すこともできます。',
    release: 'データレイクを直接検索',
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
    intro: '질문과 문서의 표현이 달라도 Milvus의 의미 검색으로 RAG에 필요한 구절을 찾을 수 있습니다. 사진 한 장으로 비슷한 상품을 검색할 수도 있습니다.',
    release: '데이터 레이크에서 바로 검색',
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
    intro: 'Mit Milvus finden Sie für RAG passende Textstellen, auch wenn die Frage anders formuliert ist als der Text. Ein Foto reicht aus, um ähnliche Produkte zu finden.',
    release: 'Im Data Lake suchen',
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
    intro: 'Con Milvus puedes encontrar pasajes para RAG aunque la pregunta y el texto usen palabras distintas. También puedes buscar productos similares a partir de una foto.',
    release: 'Busca en tu lago de datos',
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
    intro: 'Milvus trouve les passages utiles au RAG même si la question et le texte emploient des mots différents. Une photo suffit aussi pour rechercher des produits similaires.',
    release: 'Explorer le lac de données',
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
    intro: 'Milvus trova i passaggi utili per la RAG anche quando la domanda e il testo usano parole diverse. Puoi anche cercare prodotti simili a partire da una foto.',
    release: 'Cerca nel data lake',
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
    intro: 'O Milvus encontra trechos relevantes para RAG mesmo quando a pergunta e o texto usam palavras diferentes. Você também pode buscar produtos semelhantes com uma foto.',
    release: 'Busque no data lake',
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
    intro: 'Milvus находит нужные для RAG фрагменты, даже если вопрос и текст сформулированы по-разному. А по фотографии можно найти похожие товары.',
    release: 'Поиск в озере данных',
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
    intro: 'Milvus menemukan kutipan yang relevan untuk RAG meski pertanyaan dan dokumen menggunakan kata yang berbeda. Anda juga bisa mencari produk serupa dengan foto.',
    release: 'Cari di data lake',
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
    intro: 'يعثر Milvus على المقاطع المناسبة لتطبيقات RAG حتى عندما تختلف صياغة السؤال عن النص. ويمكنك أيضًا البحث عن منتجات مشابهة باستخدام صورة.',
    release: 'البحث في بحيرة البيانات',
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

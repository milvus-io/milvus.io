import type { LanguageEnum } from '@/types/localization';

type Demo = [title: string, description: string];
export type DemoCopy = {
  heading: string;
  more: string;
  pdf: Demo;
  driving: Demo;
  products: Demo;
};

export const demoCopy: Record<LanguageEnum, DemoCopy> = {
  en: {
    heading: 'Interactive demos', more: 'More demos',
    pdf: ['Search a PDF', 'Ask a question about a NASA handbook and see which three pages match best.'],
    driving: ['Find driving scenes', 'Describe a road scene and filter by object to find training examples.'],
    products: ['Rerank products', 'See how price and popularity change the order of similar products.'],
  },
  zh: {
    heading: '在线演示', more: '更多演示',
    pdf: ['检索 PDF 文档', '用一句话提问，从 NASA 手册中找出最相关的三页。'],
    driving: ['筛选驾驶场景', '描述路况，再按目标特征筛选自动驾驶训练样本。'],
    products: ['调整商品排序', '在相似度的基础上加入价格和热度，看看哪些商品排到了前面。'],
  },
  'zh-hant': {
    heading: '線上示範', more: '更多示範',
    pdf: ['搜尋 PDF 文件', '用一句話提問，從 NASA 手冊中找出最相關的三頁。'],
    driving: ['篩選駕駛場景', '描述路況，再依畫面中的物件篩選，找出符合需求的自駕訓練資料。'],
    products: ['調整商品排序', '比較只依相似度排序和納入價格與熱門程度後的商品排名。'],
  },
  ja: {
    heading: '体験デモ', more: 'その他のデモ',
    pdf: ['PDF を検索', '質問を入力して、NASA のハンドブックから関連性の高い上位 3 ページを探します。'],
    driving: ['走行シーンを検索', '道路状況を文章で指定し、映像内の物体で絞り込んで自動運転の学習データを探します。'],
    products: ['商品を再ランキング', '類似度だけで並べた場合と、価格や人気度も考慮した場合の順位を比較します。'],
  },
  ko: {
    heading: '체험 데모', more: '데모 더 보기',
    pdf: ['PDF 검색', '질문을 입력해 NASA 핸드북에서 가장 관련성 높은 세 페이지를 찾아보세요.'],
    driving: ['주행 장면 검색', '도로 상황을 설명하고 화면 속 객체를 기준으로 필터링해 자율 주행 학습 데이터를 찾아보세요.'],
    products: ['상품 순위 재조정', '유사도만 반영한 순위와 가격 및 인기도까지 반영한 순위를 비교해 보세요.'],
  },
  de: {
    heading: 'Interaktive Demos', more: 'Weitere Demos',
    pdf: ['PDF durchsuchen', 'Stellen Sie eine Frage und finden Sie die drei relevantesten Seiten eines NASA-Handbuchs.'],
    driving: ['Fahrszenen finden', 'Beschreiben Sie die Verkehrssituation und filtern Sie nach Objekten, um Trainingsdaten auszuwählen.'],
    products: ['Produkte neu sortieren', 'Vergleichen Sie die Rangfolge nach Ähnlichkeit mit einer, die auch Preis und Beliebtheit berücksichtigt.'],
  },
  fr: {
    heading: 'Démos interactives', more: 'Autres démos',
    pdf: ['Rechercher dans un PDF', 'Posez une question pour retrouver les trois pages les plus pertinentes d’un manuel de la NASA.'],
    driving: ['Trouver des scènes de conduite', 'Décrivez la scène et filtrez par objet pour sélectionner des données d’entraînement.'],
    products: ['Reclasser des produits', 'Comparez le classement par similarité avec celui qui tient aussi compte du prix et de la popularité.'],
  },
  es: {
    heading: 'Demos interactivas', more: 'Más demos',
    pdf: ['Buscar en un PDF', 'Haz una pregunta y encuentra las tres páginas más relevantes de un manual de la NASA.'],
    driving: ['Buscar escenas de conducción', 'Describe el tráfico y filtra por objeto para seleccionar datos de entrenamiento.'],
    products: ['Reordenar productos', 'Compara el orden por similitud con el que también tiene en cuenta el precio y la popularidad.'],
  },
  it: {
    heading: 'Demo interattive', more: 'Altre demo',
    pdf: ['Cerca in un PDF', 'Fai una domanda e trova le tre pagine più pertinenti di un manuale della NASA.'],
    driving: ['Trova scene di guida', 'Descrivi la scena e filtra per oggetto per selezionare i dati di addestramento.'],
    products: ['Riordina i prodotti', 'Confronta la classifica per somiglianza con quella che tiene conto anche del prezzo e della popolarità.'],
  },
  pt: {
    heading: 'Demonstrações interativas', more: 'Mais demonstrações',
    pdf: ['Pesquisar em um PDF', 'Faça uma pergunta e encontre as três páginas mais relevantes de um manual da NASA.'],
    driving: ['Buscar cenas de trânsito', 'Descreva a cena e filtre por objeto para escolher dados de treinamento.'],
    products: ['Reordenar produtos', 'Compare a ordem por similaridade com a que também considera preço e popularidade.'],
  },
  ru: {
    heading: 'Интерактивные демо', more: 'Другие демо',
    pdf: ['Поиск по PDF', 'Задайте вопрос и найдите три наиболее подходящие страницы в руководстве NASA.'],
    driving: ['Поиск дорожных сцен', 'Опишите ситуацию на дороге и добавьте фильтр по объектам, чтобы отобрать данные для обучения.'],
    products: ['Ранжирование товаров', 'Сравните выдачу по сходству с результатами, которые также учитывают цену и популярность.'],
  },
  id: {
    heading: 'Demo interaktif', more: 'Demo lainnya',
    pdf: ['Cari di PDF', 'Ajukan pertanyaan dan temukan tiga halaman paling relevan dalam buku panduan NASA.'],
    driving: ['Cari situasi lalu lintas', 'Jelaskan kondisi jalan dan filter berdasarkan objek untuk memilih data pelatihan.'],
    products: ['Urutkan ulang produk', 'Bandingkan urutan berdasarkan kemiripan dengan urutan yang juga memperhitungkan harga dan popularitas.'],
  },
  ar: {
    heading: 'عروض تفاعلية', more: 'المزيد من العروض',
    pdf: ['البحث في ملف PDF', 'اطرح سؤالًا واعثر على الصفحات الثلاث الأكثر صلة في دليل ناسا.'],
    driving: ['البحث عن مشاهد القيادة', 'صِف حالة الطريق ثم حدد العناصر التي تريد ظهورها في المشهد لاختيار بيانات التدريب.'],
    products: ['إعادة ترتيب المنتجات', 'قارن الترتيب حسب التشابه وحده بالترتيب الذي يراعي أيضًا السعر والشعبية.'],
  },
};

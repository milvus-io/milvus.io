import type { LanguageEnum } from '@/types/localization';

type Benefit = [title: string, example: string, guide: string];

export type ReleaseCopy = {
  title: string;
  summary: string;
  heading: string;
  notes: string;
  lake: Benefit;
  documents: Benefit;
  facets: Benefit;
  schema: Benefit;
  snapshots: Benefit;
  sparse: Benefit;
};

export const releaseCopy: Record<LanguageEnum, ReleaseCopy> = {
  en: {
    title: 'Open-source vector database for AI search',
    summary: 'Milvus 3.0 is an open-source vector database for semantic search, RAG and image search. Index vectors in your data lake without copying the source data.',
    heading: 'What’s new in Milvus 3.0', notes: 'Release notes',
    lake: ['Index vectors in your data lake', 'With Storage V3, map Parquet files or an Iceberg table to a read-only collection without copying the source data. Refresh it when the source changes.', 'External collections'],
    documents: ['Rank documents with multiple vectors', 'Store a document’s ColBERT token vectors in one row. MaxSim scores the whole document, and DiskANN keeps the vectors on disk to reduce memory use.', 'Multi-vector search with ColBERT'],
    facets: ['Group and aggregate search results', 'Get top matches and statistics in one request. A shoe search can return the best matches and average price per brand, based only on candidates retained by the search.', 'Search aggregation'],
    schema: ['Add full-text search to existing data', 'With Storage V3, add BM25 to an existing VARCHAR field with an analyzer. Milvus generates sparse vectors for your existing text without recreating the collection.', 'Add BM25 to a collection'],
    snapshots: ['Test against a fixed dataset', 'With Storage V3, capture a read-only snapshot. Restore it to a new collection in the same cluster to compare search results on the same data.', 'Manage collection snapshots'],
    sparse: ['Speed up sparse vector search', 'Milvus uses SINDI by default for sparse inner product search. In internal tests on four SPLADE datasets, it handled about 5–10 times as many queries per second as MaxScore.', 'Configure a sparse index'],
  },
  zh: {
    title: '面向 AI 检索的开源向量数据库',
    summary: 'Milvus 3.0 是开源向量数据库，支持语义搜索、全文搜索和混合检索。可用于检索增强生成（RAG）和以图搜图，也能直接为数据湖中的向量建索引，无需复制源数据。',
    heading: 'Milvus 3.0 新特性', notes: '查看发布说明',
    lake: ['直接为数据湖中的向量建索引', '启用 Storage V3 后，可将 Parquet 文件或 Iceberg 表映射为只读外部集合，无需复制源数据。源数据变更后，刷新集合即可同步。', '创建外部集合'],
    documents: ['用多个向量为整篇文档打分', '一行就能存下整篇文档的 ColBERT 词元向量。MaxSim 汇总每个查询词元的最佳匹配得分，用于文档排序。用 DiskANN 将向量存到磁盘，还能减少内存占用。', '用 ColBERT 检索文档'],
    facets: ['一次搜索完成分组与聚合', '按品牌、类目等字段分组，同时返回各组的匹配结果和统计值。例如，搜索跑鞋时可列出每个品牌最相关的几款鞋和均价。均价只统计检索保留的候选商品。', '配置搜索聚合'],
    schema: ['为已有数据添加全文搜索', '启用 Storage V3 后，给已配置分词器的 VARCHAR 字段添加 BM25 函数。Milvus 会为已有文本生成稀疏向量，无需重建集合。', '为集合添加 BM25 函数'],
    snapshots: ['用同一份数据对比检索效果', '启用 Storage V3 后，可为集合创建只读快照。将快照恢复到同一集群的新集合，就能在相同数据上比较不同检索方案。', '管理集合快照'],
    sparse: ['加速稀疏向量检索', 'Milvus 默认用 SINDI 做稀疏向量内积检索。在四个 SPLADE 数据集的内部测试中，其每秒查询数约为 MaxScore 的 5 至 10 倍。', '配置稀疏倒排索引'],
  },
  'zh-hant': {
    title: '專為 AI 檢索打造的開源向量資料庫',
    summary: 'Milvus 3.0 是開源向量資料庫，支援語意搜尋、全文搜尋與混合搜尋。可用於檢索增強生成（RAG）和以圖搜圖，也能直接為資料湖中的向量建立索引，無需複製來源資料。',
    heading: 'Milvus 3.0 新功能', notes: '查看版本資訊',
    lake: ['直接為資料湖中的向量建立索引', '啟用 Storage V3 後，將 Parquet 檔案或 Iceberg 表格對應至唯讀的外部集合，無需複製來源資料。來源變更後，重新整理集合即可同步。', '建立外部集合'],
    documents: ['用多個向量為整份文件評分', '每列可儲存一份文件的 ColBERT 詞元向量。MaxSim 彙整各查詢詞元的最佳匹配分數，為整份文件評分。透過 DiskANN 將向量存放在磁碟上，還能減少記憶體用量。', '用 ColBERT 搜尋文件'],
    facets: ['一次搜尋即可分組與彙總', '依品牌、類別等欄位分組，同時傳回各組的結果與統計值。例如，搜尋跑鞋時可列出各品牌最相關的幾款鞋與均價。均價只計入搜尋保留的候選商品。', '設定搜尋彙總'],
    schema: ['為現有資料加入全文搜尋', '啟用 Storage V3 後，為已設定斷詞器的 VARCHAR 欄位加入 BM25 函式。Milvus 會為現有文字產生稀疏向量，無需重建集合。', '為集合加入 BM25 函式'],
    snapshots: ['用同一份資料比較搜尋結果', '啟用 Storage V3 後，可為集合建立唯讀快照。將快照還原至相同叢集中的新集合，即可在同一份資料上比較搜尋結果。', '管理集合快照'],
    sparse: ['加速稀疏向量搜尋', 'Milvus 預設使用 SINDI 進行稀疏向量內積搜尋。在四個 SPLADE 資料集的內部測試中，其每秒查詢數約為 MaxScore 的 5 至 10 倍。', '設定稀疏倒排索引'],
  },
  ja: {
    title: 'AI 検索のためのオープンソースベクトルデータベース',
    summary: 'Milvus 3.0 はセマンティック検索、RAG、画像検索に使えるオープンソースのベクトルデータベースです。元データをコピーせずにデータレイク内のベクトルにインデックスを作成できます。',
    heading: 'Milvus 3.0 の新機能', notes: 'リリースノート',
    lake: ['データレイクをそのまま検索', 'Storage V3 で Parquet ファイルや Iceberg テーブルを読み取り専用の外部コレクションに対応付けます。元データが変わったらコレクションを更新します。', '外部コレクション'],
    documents: ['複数のベクトルで文書を順位付け', 'DiskANN で ColBERT のトークンベクトルをディスクに保存します。MaxSim がクエリの各トークンの最大類似度を合計し、文書単位で順位を付けます。', 'ColBERT による検索'],
    facets: ['検索結果のグループ化と集計', 'ランニングシューズを検索すると、ブランドごとに上位の商品と平均価格を取得できます。集計の対象は検索で残った候補です。', '検索結果の集計'],
    schema: ['既存データに全文検索を追加', 'Storage V3 でアナライザー付きの既存の VARCHAR フィールドに BM25 を追加すると、コレクションを作り直さずに既存のテキストからスパースベクトルを生成できます。', '稼働中のコレクションにフィールドを追加'],
    snapshots: ['同じデータで検索結果を比較', 'Storage V3 で読み取り専用のスナップショットを作成し、同じクラスター内の新しいコレクションに復元すると、同じデータで検索結果を比較できます。', 'スナップショットの管理'],
    sparse: ['スパースベクトル検索を高速化', 'スパースベクトルの内積検索では SINDI が既定です。4 つの SPLADE データセットを使った内部テストでは、毎秒のクエリ処理数が MaxScore の約 5～10 倍でした。', 'スパース転置索引を設定'],
  },
  ko: {
    title: 'AI 검색을 위한 오픈 소스 벡터 데이터베이스',
    summary: 'Milvus 3.0은 의미 검색, RAG 및 이미지 검색을 위한 오픈 소스 벡터 데이터베이스입니다. 원본을 복사하지 않고 데이터 레이크의 벡터를 인덱싱할 수 있습니다.',
    heading: 'Milvus 3.0의 새로운 기능', notes: '릴리스 노트',
    lake: ['데이터 레이크에서 바로 검색', 'Storage V3에서 Parquet 파일이나 Iceberg 테이블을 읽기 전용 외부 컬렉션에 매핑합니다. 원본이 바뀌면 컬렉션을 새로 고칩니다.', '외부 컬렉션'],
    documents: ['여러 벡터로 문서 순위 결정', 'DiskANN으로 ColBERT 토큰 벡터를 디스크에 저장합니다. MaxSim은 쿼리 토큰별 최고 유사도를 더해 문서 단위로 순위를 매깁니다.', 'ColBERT로 검색'],
    facets: ['검색 결과 그룹화 및 집계', '러닝화를 검색하면 브랜드별 상위 상품과 평균 가격을 함께 받을 수 있습니다. 평균은 검색 과정에서 남은 후보만으로 계산합니다.', '검색 결과 집계'],
    schema: ['기존 데이터에 전문 검색 추가', 'Storage V3에서 분석기가 설정된 기존 VARCHAR 필드에 BM25를 추가하세요. 컬렉션을 다시 만들지 않고 기존 텍스트에서 희소 벡터를 생성합니다.', '운영 중인 컬렉션에 필드 추가'],
    snapshots: ['동일한 데이터로 검색 결과 비교', 'Storage V3에서 읽기 전용 스냅샷을 만든 뒤 같은 클러스터의 새 컬렉션에 복원하면 동일한 데이터로 검색 결과를 비교할 수 있습니다.', '컬렉션 스냅샷 관리'],
    sparse: ['희소 벡터 검색 가속', '희소 벡터 내적 검색에는 기본적으로 SINDI를 사용합니다. SPLADE 데이터 세트 4개로 진행한 내부 테스트에서 초당 쿼리 수는 MaxScore의 약 5~10배였습니다.', '희소 역색인 설정'],
  },
  de: {
    title: 'Open-Source-Vektordatenbank für KI-Suche',
    summary: 'Milvus 3.0 ist eine Open-Source-Vektordatenbank für semantische Suche, RAG und Bildsuche. Indexieren Sie Vektoren direkt im Data Lake, ohne die Daten zu kopieren.',
    heading: 'Neu in Milvus 3.0', notes: 'Versionshinweise',
    lake: ['Direkt im Data Lake suchen', 'Binden Sie Parquet-Dateien oder eine Iceberg-Tabelle mit Storage V3 als schreibgeschützte externe Collection ein. Aktualisieren Sie die Collection bei Änderungen an der Quelle.', 'Externe Sammlungen'],
    documents: ['Dokumente mit mehreren Vektoren bewerten', 'Mit DiskANN liegen die Token-Vektoren von ColBERT auf dem Datenträger. MaxSim addiert die höchste Ähnlichkeit pro Abfrage-Token und bewertet so ganze Dokumente.', 'Suche mit ColBERT'],
    facets: ['Treffer gruppieren und aggregieren', 'Eine Suche nach Laufschuhen liefert die besten Modelle und den Durchschnittspreis pro Marke. In den Mittelwert fließen nur die bei der Suche berücksichtigten Kandidaten ein.', 'Suchergebnisse aggregieren'],
    schema: ['Volltextsuche für vorhandene Daten', 'Mit Storage V3 können Sie BM25 zu einem VARCHAR-Feld mit Analyzer hinzufügen. Milvus erzeugt dünn besetzte Vektoren aus vorhandenen Texten, ohne die Sammlung neu anzulegen.', 'Felder im laufenden Betrieb ergänzen'],
    snapshots: ['Suchergebnisse auf gleicher Basis vergleichen', 'Erstellen Sie mit Storage V3 einen schreibgeschützten Snapshot. Stellen Sie ihn im selben Cluster als neue Sammlung wieder her, um Suchverfahren zu vergleichen.', 'Snapshots verwalten'],
    sparse: ['Schneller mit dünn besetzten Vektoren suchen', 'Bei der Skalarproduktsuche mit dünn besetzten Vektoren ist SINDI Standard. In internen Tests mit vier SPLADE-Datensätzen verarbeitete es etwa 5- bis 10-mal so viele Anfragen pro Sekunde wie MaxScore.', 'Invertierten Index konfigurieren'],
  },
  es: {
    title: 'Base de datos vectorial de código abierto para búsquedas con IA',
    summary: 'Milvus 3.0 es una base de datos vectorial de código abierto para búsqueda semántica, RAG e imágenes. Indexa vectores en tu lago de datos sin copiar los datos originales.',
    heading: 'Novedades de Milvus 3.0', notes: 'Notas de la versión',
    lake: ['Busca en el lago de datos', 'Con Storage V3, vincula archivos Parquet o una tabla Iceberg a una colección externa de solo lectura. Actualiza la colección cuando cambie el origen.', 'Colecciones externas'],
    documents: ['Ordena documentos con varios vectores', 'Guarda en disco los vectores de tokens de ColBERT con DiskANN. MaxSim suma la mayor similitud de cada token de la consulta para ordenar documentos completos.', 'Búsqueda con ColBERT'],
    facets: ['Agrupa resultados y calcula estadísticas', 'Busca zapatillas de running y obtén los mejores modelos y el precio medio por marca en una sola consulta. El promedio solo incluye los candidatos retenidos en la búsqueda.', 'Agregación de resultados'],
    schema: ['Añade búsqueda de texto completo', 'Con Storage V3, añade BM25 a un campo VARCHAR con analizador. Milvus genera vectores dispersos a partir del texto existente sin volver a crear la colección.', 'Añadir campos a una colección activa'],
    snapshots: ['Compara resultados con los mismos datos', 'Con Storage V3, crea una instantánea de solo lectura. Restáurala en una colección nueva del mismo clúster para comparar búsquedas con los mismos datos.', 'Gestionar instantáneas'],
    sparse: ['Acelera la búsqueda con vectores dispersos', 'Milvus usa SINDI por defecto para el producto interno de vectores dispersos. En pruebas internas con cuatro conjuntos de datos SPLADE, procesó entre 5 y 10 veces más consultas por segundo que MaxScore.', 'Configurar el índice invertido'],
  },
  fr: {
    title: 'Base de données vectorielle open source pour la recherche IA',
    summary: 'Milvus 3.0 est une base de données vectorielle open source pour la recherche sémantique, le RAG et la recherche d’images. Indexez les vecteurs du lac de données sans recopier la source.',
    heading: 'Nouveautés de Milvus 3.0', notes: 'Notes de version',
    lake: ['Interrogez votre lac de données', 'Avec Storage V3, associez des fichiers Parquet ou une table Iceberg à une collection externe en lecture seule. Actualisez la collection lorsque la source évolue.', 'Collections externes'],
    documents: ['Classez les documents avec plusieurs vecteurs', 'Avec DiskANN, stockez les vecteurs des tokens ColBERT sur disque. MaxSim additionne les meilleures similarités de chaque token de la requête pour classer les documents entiers.', 'Recherche avec ColBERT'],
    facets: ['Regroupez et agrégez les résultats', 'Une recherche de chaussures de course renvoie les meilleurs modèles et le prix moyen par marque. La moyenne porte uniquement sur les candidats retenus par la recherche.', 'Agrégation des résultats'],
    schema: ['Ajoutez la recherche plein texte', 'Avec Storage V3, ajoutez BM25 à un champ VARCHAR doté d’un analyseur. Milvus génère des vecteurs creux à partir des textes existants sans recréer la collection.', 'Ajouter des champs à une collection en service'],
    snapshots: ['Comparez les résultats sur les mêmes données', 'Avec Storage V3, créez un instantané en lecture seule. Restaurez-le dans une nouvelle collection du même cluster pour comparer les résultats sur les mêmes données.', 'Gérer les instantanés'],
    sparse: ['Accélérez la recherche sur vecteurs creux', 'Milvus utilise SINDI par défaut pour le produit scalaire de vecteurs creux. Lors de tests internes sur quatre jeux de données SPLADE, son débit a atteint environ 5 à 10 fois celui de MaxScore.', 'Configurer l’index inversé'],
  },
  it: {
    title: 'Database vettoriale open source per la ricerca con IA',
    summary: 'Milvus 3.0 è un database vettoriale open source per ricerca semantica, RAG e ricerca per immagini. Indicizza i vettori nel data lake senza copiare i dati.',
    heading: 'Novità di Milvus 3.0', notes: 'Note di rilascio',
    lake: ['Cerca direttamente nel data lake', 'Con Storage V3, associa file Parquet o una tabella Iceberg a una raccolta esterna di sola lettura. Aggiorna la raccolta quando cambia la fonte.', 'Collezioni esterne'],
    documents: ['Ordina i documenti con più vettori', 'Salva su disco i vettori dei token ColBERT con DiskANN. MaxSim somma la massima similarità di ogni token della query per ordinare i documenti interi.', 'Ricerca con ColBERT'],
    facets: ['Raggruppa e aggrega i risultati', 'Cerca scarpe da corsa per ottenere i modelli migliori e il prezzo medio per marca in una sola richiesta. La media considera solo i candidati selezionati dalla ricerca.', 'Aggregazione dei risultati'],
    schema: ['Aggiungi la ricerca full-text', 'Con Storage V3, aggiungi BM25 a un campo VARCHAR con analizzatore. Milvus genera vettori sparsi dai testi esistenti senza ricreare la raccolta.', 'Aggiungere campi a una raccolta attiva'],
    snapshots: ['Confronta i risultati sugli stessi dati', 'Con Storage V3, crea uno snapshot di sola lettura. Ripristinalo in una nuova raccolta nello stesso cluster per confrontare le ricerche sugli stessi dati.', 'Gestire gli snapshot'],
    sparse: ['Accelera la ricerca su vettori sparsi', 'Milvus usa SINDI per impostazione predefinita per il prodotto scalare tra vettori sparsi. Nei test interni su quattro set di dati SPLADE ha gestito circa 5–10 volte le query al secondo di MaxScore.', 'Configura l’indice invertito'],
  },
  pt: {
    title: 'Banco de dados vetorial de código aberto para busca com IA',
    summary: 'O Milvus 3.0 é um banco de dados vetorial de código aberto para busca semântica, RAG e busca por imagem. Indexe vetores no data lake sem copiar os dados.',
    heading: 'Novidades do Milvus 3.0', notes: 'Notas da versão',
    lake: ['Pesquise diretamente no data lake', 'Com o Storage V3, associe arquivos Parquet ou uma tabela Iceberg a uma coleção externa somente para leitura. Atualize a coleção quando a origem mudar.', 'Coleções externas'],
    documents: ['Classifique documentos com vários vetores', 'Com o DiskANN, armazene em disco os vetores de tokens do ColBERT. O MaxSim soma a maior similaridade de cada token da consulta para classificar documentos inteiros.', 'Busca com ColBERT'],
    facets: ['Agrupe e agregue os resultados', 'Busque tênis de corrida e receba os melhores modelos e o preço médio por marca em uma única consulta. A média inclui apenas os candidatos mantidos pela busca.', 'Agregação de resultados'],
    schema: ['Adicione busca de texto completo', 'Com o Storage V3, adicione BM25 a um campo VARCHAR com analisador. O Milvus gera vetores esparsos a partir dos textos existentes sem recriar a coleção.', 'Adicionar campos a uma coleção em uso'],
    snapshots: ['Compare resultados com os mesmos dados', 'Com o Storage V3, crie um snapshot somente leitura. Restaure-o em uma nova coleção no mesmo cluster para comparar buscas com os mesmos dados.', 'Gerenciar snapshots'],
    sparse: ['Acelere a busca com vetores esparsos', 'O Milvus usa SINDI por padrão na busca por produto interno de vetores esparsos. Em testes internos com quatro conjuntos de dados SPLADE, a taxa de consultas por segundo foi de 5 a 10 vezes a do MaxScore.', 'Configurar o índice invertido'],
  },
  ru: {
    title: 'Векторная база данных с открытым кодом для ИИ-поиска',
    summary: 'Milvus 3.0 — векторная база данных с открытым кодом для семантического поиска, RAG и поиска по изображениям. Индексируйте векторы в озере данных без копирования исходных данных.',
    heading: 'Что нового в Milvus 3.0', notes: 'Описание релиза',
    lake: ['Поиск прямо в озере данных', 'С помощью Storage V3 свяжите файлы Parquet или таблицу Iceberg с внешней коллекцией только для чтения. Обновляйте коллекцию при изменении источника.', 'Внешние коллекции'],
    documents: ['Оценка документов по нескольким векторам', 'Храните векторы токенов ColBERT на диске с помощью DiskANN. MaxSim суммирует максимальное сходство для каждого токена запроса и ранжирует документы целиком.', 'Поиск с ColBERT'],
    facets: ['Группировка и агрегация результатов', 'По запросу «беговые кроссовки» можно получить лучшие модели и среднюю цену по каждому бренду. В расчёт входят только кандидаты, отобранные при поиске.', 'Агрегация результатов'],
    schema: ['Добавьте полнотекстовый поиск', 'В Storage V3 добавьте BM25 к полю VARCHAR с анализатором. Milvus создаст разреженные векторы из существующих текстов без пересоздания коллекции.', 'Добавление полей в рабочую коллекцию'],
    snapshots: ['Сравните результаты на одних данных', 'Создайте в Storage V3 снимок только для чтения. Восстановите его в новую коллекцию того же кластера, чтобы сравнить методы поиска на одних данных.', 'Управление снимками коллекции'],
    sparse: ['Ускорьте поиск по разреженным векторам', 'Для поиска по скалярному произведению разреженных векторов Milvus по умолчанию использует SINDI. Во внутренних тестах на четырёх наборах данных SPLADE он обработал в 5–10 раз больше запросов в секунду, чем MaxScore.', 'Настроить обратный индекс'],
  },
  id: {
    title: 'Basis data vektor sumber terbuka untuk pencarian AI',
    summary: 'Milvus 3.0 adalah basis data vektor sumber terbuka untuk pencarian semantik, RAG, dan pencarian gambar. Indeks vektor di data lake tanpa menyalin data sumber.',
    heading: 'Fitur baru Milvus 3.0', notes: 'Catatan rilis',
    lake: ['Cari langsung di data lake', 'Dengan Storage V3, petakan file Parquet atau tabel Iceberg ke koleksi eksternal hanya baca. Segarkan koleksi saat data sumber berubah.', 'Koleksi eksternal'],
    documents: ['Beri peringkat dokumen dengan banyak vektor', 'Simpan vektor token ColBERT di disk dengan DiskANN. MaxSim menjumlahkan kemiripan tertinggi setiap token kueri untuk mengurutkan dokumen utuh.', 'Pencarian dengan ColBERT'],
    facets: ['Kelompokkan dan hitung statistik hasil', 'Cari sepatu lari dan dapatkan model teratas serta harga rata-rata per merek dalam satu kueri. Rata-rata hanya mencakup kandidat yang dipertahankan saat pencarian.', 'Agregasi hasil'],
    schema: ['Tambahkan pencarian teks lengkap', 'Dengan Storage V3, tambahkan BM25 ke kolom VARCHAR yang memiliki penganalisis. Milvus membuat vektor sparse dari teks yang ada tanpa membuat ulang koleksi.', 'Tambahkan bidang ke koleksi aktif'],
    snapshots: ['Bandingkan hasil dengan data yang sama', 'Buat snapshot hanya baca dengan Storage V3. Pulihkan ke koleksi baru di klaster yang sama untuk membandingkan pencarian dengan data yang sama.', 'Kelola snapshot koleksi'],
    sparse: ['Percepat pencarian vektor sparse', 'SINDI adalah algoritme bawaan untuk pencarian hasil kali dalam vektor sparse. Dalam uji internal pada empat set data SPLADE, jumlah kueri per detiknya sekitar 5–10 kali lipat dibandingkan MaxScore.', 'Atur indeks terbalik'],
  },
  ar: {
    title: 'قاعدة بيانات متجهية مفتوحة المصدر للبحث بالذكاء الاصطناعي',
    summary: 'Milvus 3.0 قاعدة بيانات متجهية مفتوحة المصدر للبحث الدلالي وتطبيقات RAG والبحث بالصور. يمكنك فهرسة المتجهات في بحيرة البيانات من دون نسخ البيانات الأصلية.',
    heading: 'الجديد في Milvus 3.0', notes: 'ملاحظات الإصدار',
    lake: ['ابحث مباشرة في بحيرة البيانات', 'باستخدام Storage V3، اربط ملفات Parquet أو جدول Iceberg بمجموعة خارجية للقراءة فقط. حدّث المجموعة عند تغيّر البيانات الأصلية.', 'المجموعات الخارجية'],
    documents: ['ترتيب المستندات باستخدام عدة متجهات', 'استخدم DiskANN لتخزين متجهات رموز ColBERT على القرص. يجمع MaxSim أعلى درجات التشابه لكل رمز في الاستعلام لترتيب المستندات الكاملة.', 'البحث باستخدام ColBERT'],
    facets: ['تجميع النتائج وحساب الإحصاءات', 'ابحث عن أحذية الجري لتحصل على أفضل الطرازات ومتوسط السعر لكل علامة تجارية في طلب واحد. يقتصر المتوسط على المنتجات المرشحة التي احتفظ بها البحث.', 'تجميع نتائج البحث'],
    schema: ['أضف البحث النصي الكامل إلى بياناتك', 'مع Storage V3، أضف BM25 إلى حقل VARCHAR مزوّد بمحلل نصي. ينشئ Milvus متجهات متناثرة من النصوص الموجودة من دون إعادة إنشاء المجموعة.', 'إضافة حقول إلى مجموعة قيد التشغيل'],
    snapshots: ['قارن النتائج على البيانات نفسها', 'أنشئ لقطة للقراءة فقط باستخدام Storage V3 واستعدها في مجموعة جديدة ضمن العنقود نفسه لمقارنة نتائج البحث على البيانات نفسها.', 'إدارة لقطات المجموعة'],
    sparse: ['سرّع البحث بالمتجهات المتناثرة', 'تستخدم Milvus خوارزمية SINDI افتراضيًا للبحث بالضرب الداخلي للمتجهات المتناثرة. في اختبارات داخلية على أربع مجموعات بيانات SPLADE، عالجت نحو 5 إلى 10 أضعاف عدد الاستعلامات التي عالجتها MaxScore في الثانية.', 'إعداد الفهرس المعكوس'],
  },
};

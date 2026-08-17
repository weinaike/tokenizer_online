// zh strings are taken verbatim from the original site; other languages are translations.

export type Lang =
  | 'zh'
  | 'en'
  | 'ja'
  | 'ko'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'ru'
  | 'ar'

export interface LangDef {
  code: Lang
  // Name in the language itself, shown in the picker.
  native: string
  rtl?: boolean
}

// Display order in the language picker.
export const LANGS: LangDef[] = [
  { code: 'zh', native: '中文' },
  { code: 'en', native: 'English' },
  { code: 'ja', native: '日本語' },
  { code: 'ko', native: '한국어' },
  { code: 'es', native: 'Español' },
  { code: 'fr', native: 'Français' },
  { code: 'de', native: 'Deutsch' },
  { code: 'pt', native: 'Português' },
  { code: 'ru', native: 'Русский' },
  { code: 'ar', native: 'العربية', rtl: true },
]

export function isLang(value: string): value is Lang {
  return LANGS.some((l) => l.code === value)
}

export interface Dict {
  title: string
  subtitle: string
  selectModel: string
  inputText: string
  placeholder: string
  generateExample: string
  statsTitle: string
  tokenCount: string
  charCount: string
  wordCount: string
  breakdownTitle: string
  hide: string
  show: string
  clear: string
  copy: string
  copied: string
  emptyHint: string
  legendTitle: string
  foundTokens: (n: number) => string
  truncated: (n: number) => string
  legend: string[]
  tokenizerNoteTitle: string
  noteNative: string
  noteHf: string
  noteCommunity: string
  noteApprox: string
  noteLocal: string
  loadingTokenizer: string
  loadingProgress: (loadedMb: string, totalMb: string, pct: number) => string
  loadError: string
  footer: string
  exampleText: string
}

const zh: Dict = {
  title: 'AI Token计数器与分词器',
  subtitle: '支持GPT-5.6、Claude Opus 4.8、Gemini 3、GLM-5.2、DeepSeek-V4、Qwen3.5、Kimi-K3等主流模型',
  selectModel: '选择模型',
  inputText: '输入文本',
  placeholder: '在此输入或粘贴您要计算token数量的文本...',
  generateExample: '生成示例',
  statsTitle: '统计结果',
  tokenCount: 'Token 数量',
  charCount: '字符数',
  wordCount: '单词数',
  breakdownTitle: 'Token 分解',
  hide: '隐藏',
  show: '显示',
  clear: '清空',
  copy: '复制',
  copied: '已复制',
  emptyHint: '在上方输入或粘贴文本，即可实时统计 token 数',
  legendTitle: '图例与说明',
  foundTokens: (n) => `发现 ${n} 个 tokens：`,
  truncated: (n) => `文本过长，仅显示前 ${n} 个 token`,
  legend: [
    '每个彩色块代表一个 token',
    '悬停在 token 上查看其 ID',
    '⎵ 代表空格',
    '🤗 模型使用 Hugging Face 社区 tokenizer',
    '≈ 表示 tokenizer 未公开，使用最接近的 tokenizer 近似',
  ],
  tokenizerNoteTitle: 'Tokenizer 类型说明：',
  noteNative: 'OpenAI模型 - 原生 js-tiktoken（最准确）',
  noteHf: '🤗 模型 - Hugging Face 社区 tokenizer（很好的近似）',
  noteCommunity: '社区 tokenizer 是逆向工程的，但相当准确',
  noteApprox: '≈ 模型（Claude 4.7+/Gemini 等）tokenizer 未公开，本地按上一代近似，实际 token 数可能多 0–35%',
  noteLocal: '所有 tokenizer 现在都在您的浏览器中本地运行！',
  loadingTokenizer: '正在加载 tokenizer…',
  loadingProgress: (loaded, total, pct) => `正在加载 tokenizer… ${pct}%（${loaded} / ${total} MB）`,
  loadError: 'Tokenizer 加载失败，请检查网络后重试',
  footer: '所有分词均在您的浏览器本地完成，文本不会上传到任何服务器',
  exampleText:
    '两个家族，同样高贵，在维罗纳这美丽的城市，我们展开故事，从古老的仇恨引发新的冲突，让平民的鲜血污平民的双手。' +
    '从这两个宿敌的致命血仇中，一对不幸的恋人献出了生命；他们悲惨的覆灭，用死亡平息了父母的纷争。',
}

const en: Dict = {
  title: 'AI Token Counter & Tokenizer',
  subtitle: 'Supports GPT-5.6, Claude Opus 4.8, Gemini 3, GLM-5.2, DeepSeek-V4, Qwen3.5, Kimi-K3 and other popular models',
  selectModel: 'Select Model',
  inputText: 'Input Text',
  placeholder: 'Enter or paste the text you want to tokenize here...',
  generateExample: 'Generate Example',
  statsTitle: 'Statistics',
  tokenCount: 'Tokens',
  charCount: 'Characters',
  wordCount: 'Words',
  breakdownTitle: 'Token Breakdown',
  hide: 'Hide',
  show: 'Show',
  clear: 'Clear',
  copy: 'Copy',
  copied: 'Copied',
  emptyHint: 'Type or paste text above to count tokens in real time',
  legendTitle: 'Legend & notes',
  foundTokens: (n) => `Found ${n} tokens:`,
  truncated: (n) => `Text too long — showing the first ${n} tokens only`,
  legend: [
    'Each colored block represents one token',
    'Hover over a token to see its ID',
    '⎵ represents a space',
    '🤗 models use the Hugging Face community tokenizer',
    '≈ marks models whose tokenizer is unpublished — the closest one is used',
  ],
  tokenizerNoteTitle: 'Tokenizer types:',
  noteNative: 'OpenAI models — native js-tiktoken (most accurate)',
  noteHf: '🤗 models — Hugging Face community tokenizer (good approximation)',
  noteCommunity: 'Community tokenizers are reverse-engineered, but quite accurate',
  noteApprox: '≈ models (Claude 4.7+/Gemini, …) have unpublished tokenizers — counts use the previous generation and may be 0–35% low',
  noteLocal: 'All tokenizers run locally in your browser!',
  loadingTokenizer: 'Loading tokenizer…',
  loadingProgress: (loaded, total, pct) => `Loading tokenizer… ${pct}% (${loaded} / ${total} MB)`,
  loadError: 'Failed to load the tokenizer. Please check your network and try again.',
  footer: 'All tokenization runs locally in your browser — your text never leaves your device.',
  exampleText:
    'Two households, both alike in dignity, In fair Verona, where we lay our scene, ' +
    'From ancient grudge break to new mutiny, Where civil blood makes civil hands unclean. ' +
    'From forth the fatal loins of these two foes, A pair of star-crossed lovers take their life.',
}

const ja: Dict = {
  title: 'AIトークンカウンター・トークナイザー',
  subtitle: 'GPT-5.6、Claude Opus 4.8、Gemini 3、GLM-5.2、DeepSeek-V4、Qwen3.5、Kimi-K3 などの主要モデルに対応',
  selectModel: 'モデルを選択',
  inputText: 'テキストを入力',
  placeholder: 'トークン数を数えたいテキストをここに入力または貼り付けしてください…',
  generateExample: 'サンプルを生成',
  statsTitle: '統計結果',
  tokenCount: 'トークン数',
  charCount: '文字数',
  wordCount: '単語数',
  breakdownTitle: 'トークンの内訳',
  hide: '非表示',
  show: '表示',
  clear: 'クリア',
  copy: 'コピー',
  copied: 'コピーしました',
  emptyHint: '上の入力欄にテキストを入力または貼り付けると、トークン数がリアルタイムで表示されます',
  legendTitle: '凡例と説明',
  foundTokens: (n) => `${n} 個のトークンが見つかりました：`,
  truncated: (n) => `テキストが長すぎるため、最初の ${n} 個のトークンのみ表示しています`,
  legend: [
    '各色付きブロックがトークン 1 個を表します',
    'トークンにカーソルを合わせると ID を確認できます',
    '⎵ はスペースを表します',
    '🤗 モデルは Hugging Face のコミュニティトークナイザーを使用します',
    '≈ はトークナイザーが非公開のモデルで、最も近いトークナイザーによる近似です',
  ],
  tokenizerNoteTitle: 'トークナイザーの種類：',
  noteNative: 'OpenAI モデル — ネイティブ js-tiktoken（最も正確）',
  noteHf: '🤗 モデル — Hugging Face コミュニティトークナイザー（良好な近似）',
  noteCommunity: 'コミュニティトークナイザーはリバースエンジニアリングによるものですが、かなり正確です',
  noteApprox: '≈ モデル（Claude 4.7+/Gemini など）のトークナイザーは非公開のため、前世代のトークナイザーで近似しており、実際のトークン数は 0–35% 多くなる場合があります',
  noteLocal: 'すべてのトークナイザーはブラウザ内でローカルに実行されます！',
  loadingTokenizer: 'トークナイザーを読み込み中…',
  loadingProgress: (loaded, total, pct) => `トークナイザーを読み込み中… ${pct}%（${loaded} / ${total} MB）`,
  loadError: 'トークナイザーの読み込みに失敗しました。ネットワークを確認して再試行してください',
  footer: 'すべてのトークン化はブラウザ内でローカルに行われ、テキストがサーバーへ送信されることはありません',
  exampleText:
    '春はあけぼの。やうやう白くなりゆく山際、少し明かりて、紫だちたる雲の細くたなびきたる。' +
    '夏は夜。月のころはさらなり、闇もなほ、蛍の多く飛びちがひたる。' +
    '秋は夕暮れ。夕日のさして山の端いと近うなりたるに、烏の寝どころへ行くとて、三つ四つ、二つ三つなど飛び急ぐさへあはれなり。',
}

const ko: Dict = {
  title: 'AI 토큰 카운터 및 토크나이저',
  subtitle: 'GPT-5.6, Claude Opus 4.8, Gemini 3, GLM-5.2, DeepSeek-V4, Qwen3.5, Kimi-K3 등 주요 모델 지원',
  selectModel: '모델 선택',
  inputText: '텍스트 입력',
  placeholder: '토큰 수를 계산할 텍스트를 여기에 입력하거나 붙여넣으세요…',
  generateExample: '예시 생성',
  statsTitle: '통계 결과',
  tokenCount: '토큰 수',
  charCount: '글자 수',
  wordCount: '단어 수',
  breakdownTitle: '토큰 분해',
  hide: '숨기기',
  show: '보기',
  clear: '지우기',
  copy: '복사',
  copied: '복사됨',
  emptyHint: '위에 텍스트를 입력하거나 붙여넣으면 토큰 수가 실시간으로 집계됩니다',
  legendTitle: '범례 및 설명',
  foundTokens: (n) => `${n}개의 토큰 발견:`,
  truncated: (n) => `텍스트가 너무 길어 처음 ${n}개 토큰만 표시합니다`,
  legend: [
    '각 색상 블록은 토큰 하나를 나타냅니다',
    '토큰 위에 마우스를 올리면 ID를 볼 수 있습니다',
    '⎵는 공백을 나타냅니다',
    '🤗 모델은 Hugging Face 커뮤니티 토크나이저를 사용합니다',
    '≈는 토크나이저가 비공개인 모델을 나타내며, 가장 가까운 토크나이저로 근사합니다',
  ],
  tokenizerNoteTitle: '토크나이저 유형:',
  noteNative: 'OpenAI 모델 — 네이티브 js-tiktoken (가장 정확)',
  noteHf: '🤗 모델 — Hugging Face 커뮤니티 토크나이저 (양호한 근사)',
  noteCommunity: '커뮤니티 토크나이저는 리버스 엔지니어링으로 얻은 것이지만 상당히 정확합니다',
  noteApprox: '≈ 모델(Claude 4.7+/Gemini 등)의 토크나이저는 비공개라 이전 세대로 로컬 근사하며, 실제 토큰 수는 0–35% 더 많을 수 있습니다',
  noteLocal: '모든 토크나이저는 브라우저에서 로컬로 실행됩니다!',
  loadingTokenizer: '토크나이저 로드 중…',
  loadingProgress: (loaded, total, pct) => `토크나이저 로드 중… ${pct}% (${loaded} / ${total} MB)`,
  loadError: '토크나이저 로드에 실패했습니다. 네트워크를 확인한 후 다시 시도하세요',
  footer: '모든 토큰화는 브라우저에서 로컬로 수행되며, 텍스트는 서버로 전송되지 않습니다',
  exampleText:
    '토크나이저는 모델이 텍스트를 이해하는 가장 기본 단위입니다. ' +
    '같은 문장이라도 모델마다 토큰을 나누는 방식이 다르기 때문에, 정확한 사용량을 알려면 해당 모델의 토크나이저로 직접 세어 보아야 합니다. ' +
    '이 도구의 모든 계산은 브라우저 안에서만 이루어집니다.',
}

const es: Dict = {
  title: 'Contador de tokens de IA y tokenizador',
  subtitle: 'Admite GPT-5.6, Claude Opus 4.8, Gemini 3, GLM-5.2, DeepSeek-V4, Qwen3.5, Kimi-K3 y otros modelos populares',
  selectModel: 'Seleccionar modelo',
  inputText: 'Texto de entrada',
  placeholder: 'Escribe o pega aquí el texto cuyo número de tokens quieres calcular…',
  generateExample: 'Generar ejemplo',
  statsTitle: 'Estadísticas',
  tokenCount: 'Tokens',
  charCount: 'Caracteres',
  wordCount: 'Palabras',
  breakdownTitle: 'Desglose de tokens',
  hide: 'Ocultar',
  show: 'Mostrar',
  clear: 'Limpiar',
  copy: 'Copiar',
  copied: 'Copiado',
  emptyHint: 'Escribe o pega texto arriba para contar tokens en tiempo real',
  legendTitle: 'Leyenda y notas',
  foundTokens: (n) => `Se encontraron ${n} tokens:`,
  truncated: (n) => `Texto demasiado largo: solo se muestran los primeros ${n} tokens`,
  legend: [
    'Cada bloque de color representa un token',
    'Pasa el cursor sobre un token para ver su ID',
    '⎵ representa un espacio',
    'Los modelos 🤗 usan el tokenizador comunitario de Hugging Face',
    '≈ marca modelos cuyo tokenizador no se ha publicado; se usa el más parecido',
  ],
  tokenizerNoteTitle: 'Tipos de tokenizador:',
  noteNative: 'Modelos de OpenAI — js-tiktoken nativo (el más preciso)',
  noteHf: 'Modelos 🤗 — tokenizador comunitario de Hugging Face (buena aproximación)',
  noteCommunity: 'Los tokenizadores comunitarios se obtienen por ingeniería inversa, pero son bastante precisos',
  noteApprox: 'Los modelos ≈ (Claude 4.7+/Gemini, …) tienen tokenizadores no publicados: se usa la generación anterior y el recuento puede ser un 0–35 % bajo',
  noteLocal: '¡Todos los tokenizadores se ejecutan localmente en tu navegador!',
  loadingTokenizer: 'Cargando tokenizador…',
  loadingProgress: (loaded, total, pct) => `Cargando tokenizador… ${pct}% (${loaded} / ${total} MB)`,
  loadError: 'No se pudo cargar el tokenizador. Comprueba tu conexión e inténtalo de nuevo.',
  footer: 'Toda la tokenización se ejecuta localmente en tu navegador: tu texto nunca sale de tu dispositivo.',
  exampleText:
    'En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor. ' +
    'Una olla de algo más vaca que carnero, salpicón las más noches, duelos y quebrantos los sábados, lentejas los viernes, algún palomino de añadidura los domingos, consumían las tres partes de su hacienda.',
}

const fr: Dict = {
  title: 'Compteur de tokens IA et tokeniseur',
  subtitle: 'Prend en charge GPT-5.6, Claude Opus 4.8, Gemini 3, GLM-5.2, DeepSeek-V4, Qwen3.5, Kimi-K3 et d’autres modèles populaires',
  selectModel: 'Choisir un modèle',
  inputText: 'Texte d’entrée',
  placeholder: 'Saisissez ou collez ici le texte dont vous voulez compter les tokens…',
  generateExample: 'Générer un exemple',
  statsTitle: 'Statistiques',
  tokenCount: 'Nombre de tokens',
  charCount: 'Caractères',
  wordCount: 'Mots',
  breakdownTitle: 'Décomposition des tokens',
  hide: 'Masquer',
  show: 'Afficher',
  clear: 'Effacer',
  copy: 'Copier',
  copied: 'Copié',
  emptyHint: 'Saisissez ou collez du texte ci-dessus pour compter les tokens en temps réel',
  legendTitle: 'Légende et notes',
  foundTokens: (n) => `${n} tokens trouvés :`,
  truncated: (n) => `Texte trop long — seuls les ${n} premiers tokens sont affichés`,
  legend: [
    'Chaque bloc coloré représente un token',
    'Survolez un token pour voir son ID',
    '⎵ représente un espace',
    'Les modèles 🤗 utilisent le tokeniseur communautaire de Hugging Face',
    '≈ signale les modèles dont le tokeniseur n’est pas publié — le plus proche est utilisé',
  ],
  tokenizerNoteTitle: 'Types de tokeniseurs :',
  noteNative: 'Modèles OpenAI — js-tiktoken natif (le plus précis)',
  noteHf: 'Modèles 🤗 — tokeniseur communautaire de Hugging Face (bonne approximation)',
  noteCommunity: 'Les tokeniseurs communautaires proviennent de rétro-ingénierie, mais sont assez précis',
  noteApprox: 'Les modèles ≈ (Claude 4.7+/Gemini, …) ont un tokeniseur non publié — les comptages utilisent la génération précédente et peuvent être inférieurs de 0 à 35 %',
  noteLocal: 'Tous les tokeniseurs s’exécutent localement dans votre navigateur !',
  loadingTokenizer: 'Chargement du tokeniseur…',
  loadingProgress: (loaded, total, pct) => `Chargement du tokeniseur… ${pct} % (${loaded} / ${total} MB)`,
  loadError: 'Échec du chargement du tokeniseur. Vérifiez votre connexion puis réessayez.',
  footer: 'Toute la tokenisation s’effectue localement dans votre navigateur — votre texte ne quitte jamais votre appareil.',
  exampleText:
    'Le 24 février 1815, la vigie de Notre-Dame de la Garde signala le trois-mâts le Pharaon, venant de Smyrne, Trieste et Naples. ' +
    'Comme d’habitude, un pilote côtier partit aussitôt du port, raya le château d’If, et vint accoster le navire entre le cap de Morgion et l’île de Rion.',
}

const de: Dict = {
  title: 'KI-Token-Zähler und Tokenizer',
  subtitle: 'Unterstützt GPT-5.6, Claude Opus 4.8, Gemini 3, GLM-5.2, DeepSeek-V4, Qwen3.5, Kimi-K3 und weitere beliebte Modelle',
  selectModel: 'Modell auswählen',
  inputText: 'Eingabetext',
  placeholder: 'Geben Sie hier den Text ein, dessen Token-Anzahl Sie berechnen möchten, oder fügen Sie ihn ein…',
  generateExample: 'Beispiel generieren',
  statsTitle: 'Statistik',
  tokenCount: 'Token-Anzahl',
  charCount: 'Zeichen',
  wordCount: 'Wörter',
  breakdownTitle: 'Token-Aufschlüsselung',
  hide: 'Ausblenden',
  show: 'Anzeigen',
  clear: 'Leeren',
  copy: 'Kopieren',
  copied: 'Kopiert',
  emptyHint: 'Geben Sie oben Text ein oder fügen Sie ihn ein, um Tokens in Echtzeit zu zählen',
  legendTitle: 'Legende & Hinweise',
  foundTokens: (n) => `${n} Tokens gefunden:`,
  truncated: (n) => `Text zu lang — nur die ersten ${n} Tokens werden angezeigt`,
  legend: [
    'Jeder farbige Block stellt ein Token dar',
    'Fahren Sie mit der Maus über ein Token, um seine ID zu sehen',
    '⎵ steht für ein Leerzeichen',
    '🤗-Modelle verwenden den Community-Tokenizer von Hugging Face',
    '≈ kennzeichnet Modelle mit unveröffentlichtem Tokenizer — der nächstliegende wird verwendet',
  ],
  tokenizerNoteTitle: 'Tokenizer-Typen:',
  noteNative: 'OpenAI-Modelle — natives js-tiktoken (am genauesten)',
  noteHf: '🤗-Modelle — Hugging-Face-Community-Tokenizer (gute Näherung)',
  noteCommunity: 'Community-Tokenizer sind rekonstruiert, aber recht genau',
  noteApprox: 'Bei ≈-Modellen (Claude 4.7+/Gemini, …) ist der Tokenizer nicht veröffentlicht — die Zählung nutzt die vorherige Generation und kann um 0–35 % zu niedrig ausfallen',
  noteLocal: 'Alle Tokenizer laufen lokal in Ihrem Browser!',
  loadingTokenizer: 'Tokenizer wird geladen…',
  loadingProgress: (loaded, total, pct) => `Tokenizer wird geladen… ${pct} % (${loaded} / ${total} MB)`,
  loadError: 'Tokenizer konnte nicht geladen werden. Bitte prüfen Sie Ihre Netzwerkverbindung und versuchen Sie es erneut.',
  footer: 'Die gesamte Tokenisierung läuft lokal in Ihrem Browser — Ihr Text verlässt niemals Ihr Gerät.',
  exampleText:
    'Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt. ' +
    'Er lag auf seinem panzerartig harten Rücken und sah, wenn er den Kopf ein wenig hob, seinen gewölbten, braunen, von bogenförmigen Versteifungen geteilten Bauch.',
}

const pt: Dict = {
  title: 'Contador de tokens de IA e tokenizador',
  subtitle: 'Suporta GPT-5.6, Claude Opus 4.8, Gemini 3, GLM-5.2, DeepSeek-V4, Qwen3.5, Kimi-K3 e outros modelos populares',
  selectModel: 'Selecionar modelo',
  inputText: 'Texto de entrada',
  placeholder: 'Digite ou cole aqui o texto cujo número de tokens você quer calcular…',
  generateExample: 'Gerar exemplo',
  statsTitle: 'Estatísticas',
  tokenCount: 'Tokens',
  charCount: 'Caracteres',
  wordCount: 'Palavras',
  breakdownTitle: 'Decomposição de tokens',
  hide: 'Ocultar',
  show: 'Mostrar',
  clear: 'Limpar',
  copy: 'Copiar',
  copied: 'Copiado',
  emptyHint: 'Digite ou cole texto acima para contar tokens em tempo real',
  legendTitle: 'Legenda e notas',
  foundTokens: (n) => `${n} tokens encontrados:`,
  truncated: (n) => `Texto longo demais — mostrando apenas os primeiros ${n} tokens`,
  legend: [
    'Cada bloco colorido representa um token',
    'Passe o mouse sobre um token para ver o ID dele',
    '⎵ representa um espaço',
    'Modelos 🤗 usam o tokenizador da comunidade do Hugging Face',
    '≈ marca modelos cujo tokenizador não foi publicado — usa-se o mais próximo',
  ],
  tokenizerNoteTitle: 'Tipos de tokenizador:',
  noteNative: 'Modelos OpenAI — js-tiktoken nativo (mais preciso)',
  noteHf: 'Modelos 🤗 — tokenizador da comunidade do Hugging Face (boa aproximação)',
  noteCommunity: 'Os tokenizadores da comunidade são obtidos por engenharia reversa, mas são bastante precisos',
  noteApprox: 'Modelos ≈ (Claude 4.7+/Gemini etc.) têm tokenizador não publicado — a contagem usa a geração anterior e pode ser 0–35 % menor',
  noteLocal: 'Todos os tokenizadores rodam localmente no seu navegador!',
  loadingTokenizer: 'Carregando tokenizador…',
  loadingProgress: (loaded, total, pct) => `Carregando tokenizador… ${pct}% (${loaded} / ${total} MB)`,
  loadError: 'Falha ao carregar o tokenizador. Verifique sua conexão e tente novamente.',
  footer: 'Toda a tokenização acontece localmente no seu navegador — seu texto nunca sai do seu dispositivo.',
  exampleText:
    'As armas e os barões assinalados / Que da ocidental praia Lusitana / Por mares nunca de antes navegados / Passaram ainda além da Taprobana, ' +
    'Em perigos e guerras esforçados / Mais do que prometia a força humana, / Entre gente remota edificaram / Novo reino, que tanto sublimaram.',
}

const ru: Dict = {
  title: 'Счётчик токенов ИИ и токенизатор',
  subtitle: 'Поддерживает GPT-5.6, Claude Opus 4.8, Gemini 3, GLM-5.2, DeepSeek-V4, Qwen3.5, Kimi-K3 и другие популярные модели',
  selectModel: 'Выбор модели',
  inputText: 'Введите текст',
  placeholder: 'Введите или вставьте сюда текст, для которого нужно посчитать токены…',
  generateExample: 'Сгенерировать пример',
  statsTitle: 'Статистика',
  tokenCount: 'Количество токенов',
  charCount: 'Символы',
  wordCount: 'Слова',
  breakdownTitle: 'Разбивка на токены',
  hide: 'Скрыть',
  show: 'Показать',
  clear: 'Очистить',
  copy: 'Копировать',
  copied: 'Скопировано',
  emptyHint: 'Введите или вставьте текст выше, чтобы считать токены в реальном времени',
  legendTitle: 'Легенда и примечания',
  foundTokens: (n) => `Найдено токенов: ${n}`,
  truncated: (n) => `Текст слишком длинный — показаны только первые ${n} токенов`,
  legend: [
    'Каждый цветной блок — один токен',
    'Наведите курсор на токен, чтобы увидеть его ID',
    '⎵ обозначает пробел',
    'Модели 🤗 используют общественный токенизатор с Hugging Face',
    '≈ отмечает модели с неопубликованным токенизатором — используется ближайший',
  ],
  tokenizerNoteTitle: 'Типы токенизаторов:',
  noteNative: 'Модели OpenAI — нативный js-tiktoken (самый точный)',
  noteHf: 'Модели 🤗 — общественный токенизатор Hugging Face (хорошее приближение)',
  noteCommunity: 'Общественные токенизаторы получены методом обратной разработки, но довольно точны',
  noteApprox: 'У моделей ≈ (Claude 4.7+/Gemini и др.) токенизатор не опубликован — подсчёт ведётся по предыдущему поколению и может быть занижен на 0–35 %',
  noteLocal: 'Все токенизаторы работают локально в вашем браузере!',
  loadingTokenizer: 'Загрузка токенизатора…',
  loadingProgress: (loaded, total, pct) => `Загрузка токенизатора… ${pct}% (${loaded} / ${total} МБ)`,
  loadError: 'Не удалось загрузить токенизатор. Проверьте сеть и попробуйте снова.',
  footer: 'Вся токенизация выполняется локально в вашем браузере — текст не отправляется ни на какой сервер.',
  exampleText:
    'Мой дядя самых честных правил, / Когда не в шутку занемог, / Он уважать себя заставил / И лучше выдумать не мог. ' +
    'Его пример другим наука; / Но, боже мой, какая скука / С больным сидеть и день и ночь, / Не отходя ни шагу прочь!',
}

const ar: Dict = {
  title: 'عدّاد التوكنات ومُقسِّم النصوص للذكاء الاصطناعي',
  subtitle: 'يدعم GPT-5.6 وClaude Opus 4.8 وGemini 3 وGLM-5.2 وDeepSeek-V4 وQwen3.5 وKimi-K3 وغيرها من النماذج الشائعة',
  selectModel: 'اختيار النموذج',
  inputText: 'إدخال النص',
  placeholder: 'اكتب أو الصق هنا النص الذي تريد حساب عدد التوكنات له…',
  generateExample: 'توليد مثال',
  statsTitle: 'الإحصائيات',
  tokenCount: 'عدد التوكنات',
  charCount: 'عدد الأحرف',
  wordCount: 'عدد الكلمات',
  breakdownTitle: 'تفصيل التوكنات',
  hide: 'إخفاء',
  show: 'إظهار',
  clear: 'مسح',
  copy: 'نسخ',
  copied: 'تم النسخ',
  emptyHint: 'اكتب أو الصق النص في الأعلى لحساب عدد التوكنات في الوقت الفعلي',
  legendTitle: 'مفتاح الرموز والملاحظات',
  foundTokens: (n) => `تم العثور على ${n} توكن:`,
  truncated: (n) => `النص طويل جدًا — يُعرض أول ${n} توكن فقط`,
  legend: [
    'كل كتلة ملونة تمثل توكنًا واحدًا',
    'مرّر المؤشر فوق التوكن لعرض معرّفه',
    '⎵ يمثل مسافة',
    'النماذج المعلّمة بـ 🤗 تستخدم مُقسِّم النصوص المجتمعي من Hugging Face',
    'العلامة ≈ تعني أن مُقسِّم النصوص للنموذج غير منشور، فيُستخدم أقرب مُقسِّم بديل',
  ],
  tokenizerNoteTitle: 'أنواع مُقسِّمات النصوص:',
  noteNative: 'نماذج OpenAI — js-tiktoken الأصلي (الأكثر دقة)',
  noteHf: 'النماذج 🤗 — مُقسِّم نصوص مجتمعي من Hugging Face (تقريب جيد)',
  noteCommunity: 'المُقسِّمات المجتمعية مستخلصة بالهندسة العكسية لكنها دقيقة إلى حدّ كبير',
  noteApprox: 'النماذج ≈ (مثل Claude 4.7+/Gemini) مُقسِّمها غير منشور — يُحسب محليًا وفق الجيل السابق، وقد يزيد العدد الفعلي بنسبة 0–35٪',
  noteLocal: 'جميع مُقسِّمات النصوص تعمل محليًا في متصفحك!',
  loadingTokenizer: 'جارٍ تحميل مُقسِّم النصوص…',
  loadingProgress: (loaded, total, pct) => `جارٍ تحميل مُقسِّم النصوص… ${pct}٪ (${loaded} / ${total} MB)`,
  loadError: 'فشل تحميل مُقسِّم النصوص. يرجى التحقق من الشبكة والمحاولة مجددًا.',
  footer: 'تتم جميع عمليات تقسيم النص محليًا في متصفحك — لا يُرسل نصّك إلى أي خادم.',
  exampleText:
    'يقسّم مُقسِّم النصوص (التوكنايزر) النص إلى وحدات صغيرة تُسمى التوكنات، وهي الوحدات الأساسية التي تفهم بها نماذج اللغة النص. ' +
    'تختلف طريقة التقسيم من نموذج إلى آخر، لذا قد يختلف عدد التوكنات للنص نفسه حسب النموذج المستخدم. ' +
    'تتم جميع العمليات الحسابية في هذه الصفحة محليًا داخل متصفحك.',
}

export const DICTS: Record<Lang, Dict> = { zh, en, ja, ko, es, fr, de, pt, ru, ar }

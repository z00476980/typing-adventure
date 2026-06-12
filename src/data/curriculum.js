export const WORLDS = [
  { id: 1, name: '森林小屋', emoji: '🌲', description: '基准行 — 学习手指定位' },
  { id: 2, name: '密林深处', emoji: '🌳', description: '上行键 — 伸展手指' },
  { id: 3, name: '山间小路', emoji: '⛰️', description: '下行键 — 下移手指' },
  { id: 4, name: '城堡之巅', emoji: '🏰', description: '综合 — 盲打精通' },
]

export const LEVELS = [
  // World 1: Home Row (10 levels)
  { id: '1-1', world: 1, level: 1, title: '字母 A', newLetters: ['a'], fingerHint: '左手小指', targets: ['a','a','a','a','a','a','a','a','a','a','a','a','a','a','a'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-2', world: 1, level: 2, title: '字母 S', newLetters: ['s'], fingerHint: '左手无名指', targets: ['s','s','s','s','s','s','s','s','s','s','as','sa','as','sa','as'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-3', world: 1, level: 3, title: '字母 D', newLetters: ['d'], fingerHint: '左手中指', targets: ['d','d','d','d','d','d','d','d','d','d','ad','da','sad','dad','add'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-4', world: 1, level: 4, title: '字母 F', newLetters: ['f'], fingerHint: '左手食指', targets: ['f','f','f','f','f','f','f','f','f','f','af','fa','saf','fad','daff'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-5', world: 1, level: 5, title: '左手综合', newLetters: [], fingerHint: 'A S D F', targets: ['as','ad','af','sa','da','fa','sad','dad','fad','add','saf','daff','fads','sass','dada'], starThresholds: { accuracy: [80,88,95] } },
  { id: '1-6', world: 1, level: 6, title: '字母 J', newLetters: ['j'], fingerHint: '右手食指', targets: ['j','j','j','j','j','j','j','j','j','j','aj','ja','saj','jaf','jad'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-7', world: 1, level: 7, title: '字母 K', newLetters: ['k'], fingerHint: '右手中指', targets: ['k','k','k','k','k','k','k','k','k','k','ak','ka','sk','ks','jak','kad','sak','dak'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-8', world: 1, level: 8, title: '字母 L', newLetters: ['l'], fingerHint: '右手无名指', targets: ['l','l','l','l','l','l','l','l','l','l','al','la','sal','lad','fall','all','lass'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-9', world: 1, level: 9, title: '字母 ;', newLetters: [';'], fingerHint: '右手小指', targets: [';',';',';',';',';',';',';',';',';',';','a;',';a','s;',';l','ask;','fall;','lass;'], starThresholds: { accuracy: [75,85,95] } },
  { id: '1-10', world: 1, level: 10, title: '基准行挑战', newLetters: [], fingerHint: '', targets: ['sad','fad','jak','lad','all','fall','glass','daff','sass','jazz','ask','salad','flag','half','glad'], starThresholds: { accuracy: [80,88,95], minWpm: [8,12,16] } },

  // World 2: Top Row (10 levels)
  { id: '2-1', world: 2, level: 1, title: '字母 Q W', newLetters: ['q','w'], fingerHint: '左手小指/无名指', targets: ['q','w','q','w','q','w','qw','wq','qw','wq','aq','wa','sq','ws','dqw'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-2', world: 2, level: 2, title: '字母 E R', newLetters: ['e','r'], fingerHint: '左手中指/食指', targets: ['e','r','e','r','e','r','er','re','er','re','are','ear','red','read','rare'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-3', world: 2, level: 3, title: '字母 T Y', newLetters: ['t','y'], fingerHint: '左手食指', targets: ['t','y','t','y','t','y','ty','yt','ty','yt','at','ta','say','stay','tray'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-4', world: 2, level: 4, title: '字母 U I', newLetters: ['u','i'], fingerHint: '右手食指/中指', targets: ['u','i','u','i','u','i','ui','iu','ui','iu','us','sit','fit','fair','suit'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-5', world: 2, level: 5, title: '字母 O P', newLetters: ['o','p'], fingerHint: '右手无名指/小指', targets: ['o','p','o','p','o','p','op','po','op','po','so','top','pop','spot','stop'], starThresholds: { accuracy: [75,85,95] } },
  { id: '2-6', world: 2, level: 6, title: '上行+基准 组合', newLetters: [], fingerHint: '', targets: ['we','up','at','to','or','it','is','as','so','us','are','tea','try','yet','tap'], starThresholds: { accuracy: [80,88,95] } },
  { id: '2-7', world: 2, level: 7, title: '短词练习', newLetters: [], fingerHint: '', targets: ['star','tree','read','road','stay','play','trip','drop','fair','save'], starThresholds: { accuracy: [80,88,95] } },
  { id: '2-8', world: 2, level: 8, title: '短词进阶', newLetters: [], fingerHint: '', targets: ['quiet','write','reply','party','trail','dress','tired','tower','quilt','start'], starThresholds: { accuracy: [80,88,95] } },
  { id: '2-9', world: 2, level: 9, title: '短句入门', newLetters: [], fingerHint: '', targets: ['we are','it is','at sea','so far','to try','up to','read it','stay put','step up','drop it'], starThresholds: { accuracy: [82,90,95] } },
  { id: '2-10', world: 2, level: 10, title: '上行挑战', newLetters: [], fingerHint: '', targets: ['write','tired','reply','start','trail','dress','party','tower','pretty','street','yellow','purple','better','winter','forest'], starThresholds: { accuracy: [82,90,95], minWpm: [10,14,18] } },

  // World 3: Bottom Row (10 levels)
  { id: '3-1', world: 3, level: 1, title: '字母 Z X', newLetters: ['z','x'], fingerHint: '左手小指/无名指', targets: ['z','x','z','x','z','x','zx','xz','zx','xz','az','ax','zax','ax','zap'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-2', world: 3, level: 2, title: '字母 C V', newLetters: ['c','v'], fingerHint: '左手中指/食指', targets: ['c','v','c','v','c','v','cv','vc','cv','vc','cat','vat','car','via','cave'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-3', world: 3, level: 3, title: '字母 B N', newLetters: ['b','n'], fingerHint: '左手食指', targets: ['b','n','b','n','b','n','bn','nb','bn','nb','ban','cab','can','bin','barn'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-4', world: 3, level: 4, title: '字母 M', newLetters: ['m'], fingerHint: '右手食指', targets: ['m','m','m','m','m','m','m','m','m','m','am','ma','man','mam','ram'], starThresholds: { accuracy: [75,85,95] } },
  { id: '3-5', world: 3, level: 5, title: '下行综合', newLetters: [], fingerHint: '', targets: ['z','x','c','v','b','n','m','zax','vax','cab','ban','man','van','can','mix'], starThresholds: { accuracy: [80,88,95] } },
  { id: '3-6', world: 3, level: 6, title: '下行+基准', newLetters: [], fingerHint: '', targets: ['am','an','as','at','ax','be','by','bat','cab','dad','fan','gas','van','can','ban'], starThresholds: { accuracy: [80,88,95] } },
  { id: '3-7', world: 3, level: 7, title: '全键盘短词', newLetters: [], fingerHint: '', targets: ['box','van','zoo','mix','fun','red','big','sun','cat','dog','run','fix','yes','win','job'], starThresholds: { accuracy: [82,90,95] } },
  { id: '3-8', world: 3, level: 8, title: '全键盘中词', newLetters: [], fingerHint: '', targets: ['music','video','crazy','brave','dance','fancy','green','happy','jumbo','lucky'], starThresholds: { accuracy: [82,90,95] } },
  { id: '3-9', world: 3, level: 9, title: '句子练习', newLetters: [], fingerHint: '', targets: ['a big van','my red box','a fun cat','the big zoo','we can run','yes we can','see the cat','i see a fox','my big bed','the red sun'], starThresholds: { accuracy: [84,92,95] } },
  { id: '3-10', world: 3, level: 10, title: '下行挑战', newLetters: [], fingerHint: '', targets: ['brave','crazy','dance','green','happy','jumbo','lucky','music','video','fancy','puzzle','breeze','candle','vibrant','zebra'], starThresholds: { accuracy: [84,92,95], minWpm: [12,16,20] } },

  // World 4: Mastery (10 levels)
  { id: '4-1', world: 4, level: 1, title: '动物主题', newLetters: [], fingerHint: '', targets: ['cat','dog','fox','bird','fish','bear','frog','deer','wolf','duck','horse','tiger','racoon','rabbit','dolphin'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-2', world: 4, level: 2, title: '食物主题', newLetters: [], fingerHint: '', targets: ['apple','bread','cake','donut','egg','fish','grape','honey','juice','kiwi','lemon','milk','nut','olive','pizza'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-3', world: 4, level: 3, title: '颜色主题', newLetters: [], fingerHint: '', targets: ['red','blue','green','pink','black','white','brown','purple','yellow','orange','gold','silver','navy','coral','ivory'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-4', world: 4, level: 4, title: '数字与标点', newLetters: [], fingerHint: '', targets: ['red 1','blue 2','big 3','fun 4','cat 5','dog 6','fox 7','bird 8','fish 9','bear 10','i see 2 cats.','i have 3 dogs.','5 red foxes!','10 blue fish!','2 big bears?'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-5', world: 4, level: 5, title: '大写字母', newLetters: [], fingerHint: '', targets: ['Cat','Dog','Fox','Red','Big','Fun','I see a Cat','My Dog is big','A Red Fox','The Big Bear','I like Fish','This is Fun','My Cat is fat','Here is a Bird','That is a Frog'], starThresholds: { accuracy: [84,92,95] } },
  { id: '4-6', world: 4, level: 6, title: '短句1', newLetters: [], fingerHint: '', targets: ['I see a red fox','The big dog can run','My cat likes fish','A bird can fly','The bear is brown','I like green apples','My dog is very fast','The cat is on the mat','We can play all day','She has a blue hat'], starThresholds: { accuracy: [86,93,96] } },
  { id: '4-7', world: 4, level: 7, title: '短句2', newLetters: [], fingerHint: '', targets: ['The sun is yellow','I love my pet dog','We go to the park','She reads a book','He rides a bike','The flowers are pretty','I eat a red apple','My mom makes pizza','We have a big house','The bird sings a song'], starThresholds: { accuracy: [86,93,96] } },
  { id: '4-8', world: 4, level: 8, title: '段落挑战', newLetters: [], fingerHint: '', targets: ['I see a cat. The cat is big. The cat is red.','My dog can run. My dog can jump. My dog is fun.','The fox is in the box. The fox is red. The fox is fast.','I have a pet fish. It is orange. It can swim fast.','We go to the zoo. We see a bear. The bear is big and brown.'], starThresholds: { accuracy: [86,93,96], minWpm: [14,18,22] } },
  { id: '4-9', world: 4, level: 9, title: '速度冲刺', newLetters: [], fingerHint: '', targets: ['the','cat','dog','big','red','run','fast','bird','fish','jump','play','read','book','tree','star','sky','blue','green','pink','sun','moon','rain','snow','wind','lake'], starThresholds: { accuracy: [88,94,97], minWpm: [16,20,24] } },
  { id: '4-10', world: 4, level: 10, title: '🏆 毕业挑战', newLetters: [], fingerHint: '', targets: ['I love to type with all my fingers','Typing is fun and fast','The quick brown fox jumps over the lazy dog','I can type without looking at the keyboard','My fingers know where every letter is','Practice makes perfect every single day','I am a typing star and I feel so proud','I can write stories and share them with my friends','Typing helps me learn and have fun at the same time','I will keep practicing and become even faster'], starThresholds: { accuracy: [90,95,98], minWpm: [16,20,24] } },
]

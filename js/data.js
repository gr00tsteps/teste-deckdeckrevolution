// Ordem das skills em todos os arrays: STREAM, VOLTAGE, CHAOS, AIR, FREEZE, TRICKS
const SK = ['STREAM', 'VOLTAGE', 'CHAOS', 'AIR', 'FREEZE', 'TRICKS'];
const SONGS = [
  { id: 1, n: 'Butterfly', a: 'SMILE.dk', lv: 'Basic', s: [4,2,0,2,0,0] },
  { id: 2, n: 'Kung Fu Fighting', a: 'BUS STOP ft. CARL DOUGLAS', lv: 'Difficult', s: [3,2,0,2,0,0] },
  { id: 3, n: 'Have You Never Been Mellow', a: 'The Olivia Project', lv: 'Difficult', s: [3,2,0,0,0,0] },
  { id: 4, n: 'Brilliant 2U', a: 'NAOKI', lv: 'Expert', s: [6,5,2,6,0,0] },
  { id: 5, n: 'Bad Girls', a: 'Juliet Roberts', lv: 'Expert', s: [5,4,2,7,0,0] },
  { id: 6, n: 'Boom Boom Dollar', a: 'King Kong & D. Jungle Girls', lv: 'Challenge', s: [7,5,6,11,2,0] },
  { id: 7, n: 'DXY!', a: 'TaQ', lv: 'Beginner', s: [2,3,0,6,0,0] },
  { id: 8, n: 'BAG', a: 'RevenG', lv: 'Expert', s: [8,5,11,0,0,0] },
  { id: 9, n: 'Konoko no nanatsu no oiwaini', a: 'Asaki', lv: 'Beginner', s: [2,2,1,1,0,0] },
  { id: 10, n: 'CURUS', a: 'D-CREW', lv: 'Beginner', s: [2,1,0,0,0,1] },
  { id: 11, n: 'Soul Crash', a: 'nc ft. HARDCORE NATION', lv: 'Basic', s: [4,3,0,4,2,0] },
  { id: 12, n: 'Vem Brincar', a: 'Caldeira feat. Téka Penteriche', lv: 'Difficult', s: [4,3,1,4,4,0] },
  { id: 13, n: 'Saber Wing', a: 'TAG', lv: 'Beginner', s: [3,3,0,1,0,3] },
  { id: 14, n: "A Geisha's Dream", a: 'NAOKI feat. Smile.dk', lv: 'Basic', s: [4,3,1,3,3,0] },
  { id: 15, n: 'smooooch・∀・', a: 'kors k', lv: 'Challenge', s: [6,5,2,8,3,1] },
  { id: 16, n: 'Shakunetsu Beach Side Bunny', a: 'DJ Mass MAD Izm*', lv: 'Basic', s: [4,4,1,7,6,0] },
  { id: 17, n: 'Bad Apple!! feat. nomico', a: 'Alstroemeria Records', lv: 'Beginner', s: [2,2,0,0,5,0] },
  { id: 18, n: 'Red. by Full Metal Jacket', a: 'DJ Mass MAD Izm*', lv: 'Beginner', s: [1,2,0,1,1,0] },
  { id: 19, n: 'Kyoufuu all back', a: 'Yukopi', lv: 'Beginner', s: [1,1,0,0,1,0] },
  // ---- Cartas novas (id interno = 1000 + número do arquivo) ----
  { id: 1119, n: 'Mei', a: 'Amuro vs Killer', lv: 'Beginner', s: [2,3,0,1,1,2] },
  { id: 1127, n: 'Snow Prism', a: 'Qrispy Joybox', lv: 'Difficult', s: [5,6,1,6,4,0] },
  { id: 1131, n: 'WOW WOW VENUS', a: 'VENUS', lv: 'Expert', s: [6,6,3,5,4,0] },
  { id: 1142, n: 'Idola', a: 'iconoclasm feat. GUMI', lv: 'Difficult', s: [7,7,2,5,7,0] },
  { id: 1146, n: 'Romancing Layer', a: 'TAG', lv: 'Difficult', s: [6,5,2,1,3,0] },
  { id: 1149, n: 'Dadadadadadadadadadada', a: 'Hige Driver join. SELEN', lv: 'Challenge', s: [13,9,11,4,2,0] },
  { id: 1161, n: 'BI', a: 'Rissyuu feat. Choko', lv: 'Basic', s: [6,4,2,1,5,0] },
  { id: 1167, n: 'HYPERTWIST', a: 'TANUKI', lv: 'Beginner', s: [3,2,0,1,2,0] },
  { id: 1169, n: 'Firestorm', a: 'ETIA.', lv: 'Expert', s: [8,10,10,9,9,0] },
  { id: 1175, n: 'EON BREAK', a: 'VIRTUAL SELF', lv: 'Difficult', s: [6,8,0,1,2,5] },
  { id: 1033, n: 'AFRONOVA', a: 'RE-VENGE', lv: 'Expert', s: [9,7,3,8,0,0] },
  { id: 1038, n: 'DROP OUT', a: 'NW 260', lv: 'Expert', s: [9,9,2,7,0,0] },
  { id: 1004, n: 'Butterfly (Difficult)', a: 'SMILE.dk', lv: 'Difficult', s: [4,2,0,5,0,0] },
  { id: 1045, n: 'Abyss', a: 'dj TAKA', lv: 'Basic', s: [3,2,0,1,0,2] },
  { id: 1063, n: 'BREAK DOWN!', a: 'BeForU', lv: 'Basic', s: [2,4,0,2,1,0] },
  { id: 1077, n: 'DoLL', a: 'TERRA', lv: 'Difficult', s: [5,4,1,2,12,0] },
  { id: 1080, n: 'XEPHER', a: 'TATSH', lv: 'Challenge', s: [11,9,10,4,3,0] },
  { id: 1056, n: 'SO DEEP (PERFECT SPHERE REMIX)', a: 'SILVERTEAR', lv: 'Expert', s: [8,7,10,1,1,0] },
  { id: 1090, n: 'CURUS (Difficult)', a: 'D-CREW', lv: 'Difficult', s: [3,3,0,1,18,1] },
  { id: 1181, n: 'Red. by Full Metal Jacket (Basic)', a: 'DJ Mass MAD Izm*', lv: 'Basic', s: [3,4,0,2,1,0] },
  { id: 1065, n: 'SAKURA', a: 'RevenG', lv: 'Challenge', s: [7,6,1,1,1,6] },
  { id: 1097, n: 'Freeway Shuffle', a: 'dj TAKA', lv: 'Challenge', s: [7,6,5,1,1,0] },
  { id: 1043, n: 'Abyss (Expert)', a: 'dj TAKA', lv: 'Expert', s: [6,5,3,0,0,2] },
  { id: 1054, n: 'Healing Vision (Angelic Mix)', a: '2MB', lv: 'Basic', s: [4,5,0,1,0,2] },
  // --- cartas adicionadas (outras dificuldades + Holic, Across The Nightmare, Last Message) ---
  { id: 1002, n: 'Butterfly (Challenge)', a: 'SMILE.dk', lv: 'Challenge', s: [7,5,6,3,1,0] },
  { id: 1003, n: 'Butterfly (Expert)', a: 'SMILE.dk', lv: 'Expert', s: [5,3,1,3,1,0] },
  { id: 1006, n: 'Butterfly (Beginner)', a: 'SMILE.dk', lv: 'Beginner', s: [2,2,0,0,0,0] },
  { id: 1007, n: 'Kung Fu Fighting (Challenge)', a: 'BUS STOP ft. CARL DOUGLAS', lv: 'Challenge', s: [6,4,6,3,4,0] },
  { id: 1008, n: 'Kung Fu Fighting (Expert)', a: 'BUS STOP ft. CARL DOUGLAS', lv: 'Expert', s: [5,3,1,3,1,0] },
  { id: 1010, n: 'Kung Fu Fighting (Basic)', a: 'BUS STOP ft. CARL DOUGLAS', lv: 'Basic', s: [3,2,0,1,0,0] },
  { id: 1011, n: 'Kung Fu Fighting (Beginner)', a: 'BUS STOP ft. CARL DOUGLAS', lv: 'Beginner', s: [2,2,0,1,0,0] },
  { id: 1012, n: 'Have You Never Been Mellow (Challenge)', a: 'The Olivia Project', lv: 'Challenge', s: [6,6,5,1,0,0] },
  { id: 1013, n: 'Have You Never Been Mellow (Expert)', a: 'The Olivia Project', lv: 'Expert', s: [4,4,1,2,0,0] },
  { id: 1015, n: 'Have You Never Been Mellow (Basic)', a: 'The Olivia Project', lv: 'Basic', s: [2,2,0,0,0,0] },
  { id: 1016, n: 'Have You Never Been Mellow (Beginner)', a: 'The Olivia Project', lv: 'Beginner', s: [1,2,0,1,0,0] },
  { id: 1017, n: 'Brilliant 2U (Challenge)', a: 'NAOKI', lv: 'Challenge', s: [7,5,4,5,0,0] },
  { id: 1019, n: 'Brilliant 2U (Difficult)', a: 'NAOKI', lv: 'Difficult', s: [5,4,1,6,0,0] },
  { id: 1020, n: 'Brilliant 2U (Basic)', a: 'NAOKI', lv: 'Basic', s: [4,4,1,1,0,0] },
  { id: 1021, n: 'Brilliant 2U (Beginner)', a: 'NAOKI', lv: 'Beginner', s: [3,3,0,1,0,0] },
  { id: 1022, n: 'Bad Girls (Challenge)', a: 'Juliet Roberts', lv: 'Challenge', s: [7,6,5,8,0,0] },
  { id: 1024, n: 'Bad Girls (Difficult)', a: 'Juliet Roberts', lv: 'Difficult', s: [4,3,1,6,0,0] },
  { id: 1025, n: 'Bad Girls (Basic)', a: 'Juliet Roberts', lv: 'Basic', s: [3,3,1,1,0,0] },
  { id: 1026, n: 'Bad Girls (Beginner)', a: 'Juliet Roberts', lv: 'Beginner', s: [1,2,0,0,0,0] },
  { id: 1028, n: 'Boom Boom Dollar (Expert)', a: 'King Kong & D. Jungle Girls', lv: 'Expert', s: [6,5,2,2,0,0] },
  { id: 1029, n: 'Boom Boom Dollar (Difficult)', a: 'King Kong & D. Jungle Girls', lv: 'Difficult', s: [5,4,1,1,0,0] },
  { id: 1030, n: 'Boom Boom Dollar (Basic)', a: 'King Kong & D. Jungle Girls', lv: 'Basic', s: [3,2,0,0,0,0] },
  { id: 1031, n: 'Boom Boom Dollar (Beginner)', a: 'King Kong & D. Jungle Girls', lv: 'Beginner', s: [2,2,0,0,0,0] },
  { id: 1042, n: 'Holic (Challenge)', a: 'TaQ', lv: 'Challenge', s: [8,9,5,3,0,0] },
  { id: 2043, n: 'Holic (Expert)', a: 'TaQ', lv: 'Expert', s: [6,6,1,3,0,0] },
  { id: 1044, n: 'Holic (Difficult)', a: 'TaQ', lv: 'Difficult', s: [4,4,0,1,0,0] },
  { id: 2045, n: 'Holic (Basic)', a: 'TaQ', lv: 'Basic', s: [3,4,0,1,0,0] },
  { id: 1046, n: 'Holic (Beginner)', a: 'TaQ', lv: 'Beginner', s: [2,3,0,1,0,0] },
  { id: 2080, n: 'Across The Nightmare (Challenge)', a: 'Jimmy Weckl', lv: 'Challenge', s: [8,11,1,8,0,0] },
  { id: 1081, n: 'Across The Nightmare (Expert)', a: 'Jimmy Weckl', lv: 'Expert', s: [6,9,1,7,2,0] },
  { id: 1082, n: 'Across The Nightmare (Difficult)', a: 'Jimmy Weckl', lv: 'Difficult', s: [5,6,1,2,2,0] },
  { id: 1083, n: 'Across The Nightmare (Basic)', a: 'Jimmy Weckl', lv: 'Basic', s: [4,6,0,3,1,0] },
  { id: 1084, n: 'Across The Nightmare (Beginner)', a: 'Jimmy Weckl', lv: 'Beginner', s: [3,4,0,2,0,0] },
  { id: 1085, n: 'Last Message (Challenge)', a: 'good-cool feat. Meg', lv: 'Challenge', s: [2,10,1,2,0,0] },
  { id: 1086, n: 'Last Message (Expert)', a: 'good-cool feat. Meg', lv: 'Expert', s: [5,6,1,3,2,0] },
  { id: 1087, n: 'Last Message (Difficult)', a: 'good-cool feat. Meg', lv: 'Difficult', s: [4,5,0,2,3,0] },
  { id: 1088, n: 'Last Message (Basic)', a: 'good-cool feat. Meg', lv: 'Basic', s: [3,4,0,1,1,0] },
  { id: 1089, n: 'Last Message (Beginner)', a: 'good-cool feat. Meg', lv: 'Beginner', s: [2,2,0,1,0,0] },
];
const SONG_BY_ID = Object.fromEntries(SONGS.map(s => [s.id, s]));
const META = { 1:[5,160,135], 2:[5,118,116], 3:[5,118,126], 4:[10,225,150], 5:[8,194,122], 6:[11,235,135], 7:[5,108,148], 8:[13,382,65], 9:[3,97,161], 10:[2,82,188], 11:[7,206,142], 12:[7,219,135], 13:[5,162,222], 14:[6,192,140], 15:[10,324,177], 16:[8,253,153], 17:[3,104,138], 18:[3,100,158], 19:[1,57,135],
  1119:[3,44,200], 1127:[9,271,196], 1131:[11,376,157], 1142:[12,438,201], 1146:[11,278,150], 1149:[16,618,156], 1161:[9,318,169], 1167:[5,162,190], 1169:[16,492,177],
  1175:[13,422,356], 1033:[13,370,200], 1038:[13,397,260], 1004:[6,160,135], 1045:[5,168,142], 1063:[5,144,190], 1077:[8,251,170], 1080:[15,530,170],
  1056:[14,498,140], 1090:[7,123,188], 1181:[6,240,158], 1065:[11,356,320], 1097:[12,372,145], 1043:[10,309,142], 1054:[7,273,196],
  1002:[11,323,135], 1003:[8,213,135], 1006:[2,88,135], 1007:[10,249,116], 1008:[6,150,116], 1010:[4,96,116], 1011:[2,77,116], 1012:[12,236,126], 1013:[7,171,126], 1015:[3,68,126], 1016:[1,52,126], 1017:[10,264,150], 1019:[6,176,150], 1020:[6,162,150], 1021:[3,95,150], 1022:[11,248,122], 1024:[6,144,122], 1025:[4,96,122], 1026:[2,48,122], 1028:[9,209,135], 1029:[7,156,135], 1030:[4,103,135], 1031:[2,77,135], 1042:[15,446,155], 2043:[11,313,155], 1044:[9,228,155], 2045:[7,189,155], 1046:[4,103,155], 2080:[13,372,300], 1081:[12,305,300], 1082:[10,274,300], 1083:[8,205,300], 1084:[7,171,300], 1085:[12,143,155], 1086:[11,308,155], 1087:[7,221,155], 1088:[5,150,155], 1089:[3,116,155] }; // [Level, Max Combo, BPM (maior)]
SONGS.forEach(s => ([s.lvn, s.cb, s.bpm] = META[s.id]));
const SHOCK = [6, 15];
const MINE_DURATION = Infinity; // rodadas de duração do Shock Arrow (Campo Minado); Infinity = resto da partida // músicas com o símbolo de Shock Arrows (⚡)
const SPECIALS = {
  mine:  { id: 20, n: 'Shock Arrow', d: 'EFEITO DURADOURO (resto da partida): a cada rodada, suas músicas com Shock Arrows (⚡) ganham +1 em todas as skills e a música do adversário com AIR = 0 perde 2 pontos na maior skill.' },
  rev:   { id: 21, n: 'Revés', d: 'Inverte as suas skills com as da carta do adversário nesta rodada.' },
  duo:   { id: 22, n: 'Fantastic Duo', d: 'Compra a próxima carta do deck e soma a skill da rodada. Os pontos dessa skill na 2ª carta são zerados; ela não vai ao cemitério.' },
  surv:  { id: 23, n: 'Sobrevida', d: 'Todas as skills com valor zero da sua carta ativa ganham +2 pontos, de forma PERMANENTE.' },
  roul:  { id: 24, n: 'Segunda Chance', d: 'O adversário embaralha o seu baralho e você compra uma nova carta para esta rodada.' },
  slow:  { id: 25, n: 'Slow Down', d: 'Diminui em até 3 pontos, de forma PERMANENTE, a skill VOLTAGE da carta ativa do oponente.' },
  nerf:  { id: 26, n: 'Nerfando', d: 'Corta pela metade CHAOS, STREAM e VOLTAGE de TODAS as cartas, exceto níveis Beginner e Basic.' },
  thaw:  { id: 200, n: 'Descongelar', d: 'Diminui em até 3 pontos, de forma PERMANENTE, a skill FREEZE da carta ativa do oponente.' },
  nojump: { id: 201, n: 'Sem Pular', d: 'Diminui em até 3 pontos, de forma PERMANENTE, a skill AIR da carta ativa do oponente.' },
  worm:  { id: 203, n: 'Earthworm', d: 'Sua carta ativa ganha +3 pontos, de forma PERMANENTE, na skill TRICKS.' },
  speed: { id: 27, n: 'Speed Up', d: 'Diminui em até 3 pontos, de forma PERMANENTE, a skill CHAOS da carta ativa do oponente.' },
};
// Especiais de efeito permanente na carta: chave -> [índice da skill, variação]. Redutores atingem a carta ativa do oponente; Earthworm, a sua.
const PERM = { slow: [1, -3], speed: [2, -3], nojump: [3, -3], thaw: [4, -3], worm: [5, 3] };
// EX Score: pontos por julgamento (OK = acerto do hold na skill FREEZE; NG = hold perdido)
const EXPTS = { marvelous: 4, perfect: 3, great: 2, good: 1, miss: 0, ok: 4, ng: 0 };
// Bônus do EX Score pela nota da partida (tier 1-17 do tema): AAA 10x, AA 5x, A 3x, B 2x, C 1,5x, D 1x, E 0x
const GRADE_MULT = t => (t <= 2 ? 10 : t <= 5 ? 5 : t <= 8 ? 3 : t <= 11 ? 2 : t <= 14 ? 1.5 : t <= 16 ? 1 : 0);
const GRADE_LETTER = t => (t <= 2 ? 'AAA' : t <= 5 ? 'AA' : t <= 8 ? 'A' : t <= 11 ? 'B' : t <= 14 ? 'C' : t <= 16 ? 'D' : 'E');
// Groove Radar do deck (tela de seleção). Cores seguem as skills; TRICKS fica fora do radar (caveiras).
const RADAR_ORDER = [0, 2, 4, 3, 1];   // índices de SK: STREAM (topo) → CHAOS → FREEZE → AIR → VOLTAGE, sentido horário (padrão DDR)
const TRICKS_PER_SKULL = 10;           // pontos de TRICKS por caveira: 0 = 0 · 1–10 = 1 · 11–20 = 2 … (máx. 10 caveiras)
const SK_COLOR = ['#ff7a00', '#ffd400', '#ff2bd6', '#00c8ff', '#5dff7a', '#b27bff'];
const SPEC_KEYS = Object.keys(SPECIALS);
const img = id => 'assets/cards/' + (id >= 1000 ? 'n' + (id - 1000) : String(id).padStart(2, '0')) + '.webp';
const VERSO = 'assets/cards/verso.webp';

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
];
const META = { 1:[5,160,135], 2:[5,118,116], 3:[5,118,126], 4:[10,225,150], 5:[8,194,122], 6:[11,235,135], 7:[5,108,148], 8:[13,382,65], 9:[3,97,161], 10:[2,82,188], 11:[7,206,142], 12:[7,219,135], 13:[5,162,222], 14:[6,192,140], 15:[10,324,177], 16:[8,253,153], 17:[3,104,138], 18:[3,100,158], 19:[1,57,135] };
SONGS.forEach(s => ([s.lvn, s.cb, s.bpm] = META[s.id]));
const SHOCK = [6, 15]; // músicas com o símbolo de Shock Arrows (⚡)
const SPECIALS = {
  mine:  { id: 20, n: 'Campo Minado', d: 'Suas músicas com Shock Arrows (⚡) ganham +1 em todas as skills. Se a música do adversário tiver AIR = 0, ela perde 2 pontos na maior skill.' },
  rev:   { id: 21, n: 'Revés', d: 'Inverte as suas skills com as da carta do adversário nesta rodada.' },
  duo:   { id: 22, n: 'Fantastic Duo', d: 'Compra a próxima carta do deck e soma a skill da rodada. Os pontos dessa skill na 2ª carta são zerados; ela não vai ao cemitério.' },
  surv:  { id: 23, n: 'Sobrevida', d: '+2 pontos para qualquer skill com valor igual a zero.' },
  roul:  { id: 24, n: 'Segunda Chance', d: 'O adversário embaralha o seu baralho e você compra uma nova carta para esta rodada.' },
  slow:  { id: 25, n: 'Slow Down', d: 'Diminui em até 3 pontos a skill VOLTAGE da carta do oponente.' },
  nerf:  { id: 26, n: 'Nerfando', d: 'Corta pela metade CHAOS, STREAM e VOLTAGE de TODAS as cartas, exceto níveis Beginner e Basic.' },
  speed: { id: 27, n: 'Speed Up', d: 'Diminui em até 3 pontos a skill CHAOS da carta do oponente.' },
};
const SPEC_KEYS = Object.keys(SPECIALS);
const img = id => 'assets/cards/' + String(id).padStart(2, '0') + '.webp';
const VERSO = 'assets/cards/verso.webp';

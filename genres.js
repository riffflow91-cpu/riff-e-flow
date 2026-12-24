// Taxonomia completa de 108 subgêneros de Rock, Rap/Hip-Hop e Fusões para o "Me Surpreenda"
// Cada subgênero possui faixa real com vídeo verificado no YouTube.

window.SUBGENRE_GROUPS = [
  {
    id: 'rock-classicos',
    title: 'Rock — Clássicos e Raízes',
    genre: 'rock',
    items: [
      'Rock and Roll (anos 50)',
      'Rockabilly',
      'Blues Rock',
      'Folk Rock',
      'Surf Rock',
      'Garage Rock',
      'Pub Rock',
      'Southern Rock',
      'Heartland Rock'
    ]
  },
  {
    id: 'rock-psicodelico',
    title: 'Rock — Psicodélico, Progressivo e Experimental',
    genre: 'rock',
    items: [
      'Psychedelic Rock (Psicodélico)',
      'Acid Rock',
      'Space Rock',
      'Progressive Rock (Prog Rock)',
      'Krautrock',
      'Art Rock',
      'Math Rock',
      'Post-Rock',
      'Experimental / Noise Rock',
      'Shoegaze',
      'Dream Pop'
    ]
  },
  {
    id: 'rock-hard-metal',
    title: 'Rock — Hard Rock e Heavy Metal',
    genre: 'rock',
    items: [
      'Hard Rock',
      'Glam Rock / Hair Metal',
      'Arena Rock',
      'Heavy Metal (Clássico)',
      'Thrash Metal',
      'Death Metal (Melodic, Technical, Brutal)',
      'Black Metal (Atmospheric, Depressive/DSBM)',
      'Power Metal',
      'Doom Metal / Sludge Metal / Stoner Rock',
      'Progressive Metal',
      'Symphonic Metal',
      'Gothic Metal',
      'Folk Metal',
      'Industrial Metal',
      'Groove Metal',
      'Metalcore / Deathcore'
    ]
  },
  {
    id: 'rock-punk-alt',
    title: 'Rock — Punk e Alternativo',
    genre: 'rock',
    items: [
      'Punk Rock',
      'Pop Punk',
      'Hardcore Punk',
      'Post-Hardcore',
      'Skate Punk',
      'Crust Punk / D-Beat',
      'Post-Punk',
      'New Wave',
      'Gothic Rock (Goth)',
      'Alternative Rock (Rock Alternativo)',
      'Grunge',
      'Indie Rock',
      'Britpop',
      'Emo / Midwest Emo / Screamo',
      'J-Rock (Japanese Rock)'
    ]
  },
  {
    id: 'rock-brasil',
    title: 'Rock — Nacionais e Regionais',
    genre: 'rock',
    items: [
      'BRock (Rock Nacional anos 80)',
      'Samba Rock',
      'Manguebeat',
      'Tropicália / Rock Psicodélico Brasileiro',
      'Rock Gaúcho',
      'Rock Rural'
    ]
  },
  {
    id: 'rap-classicos-eua',
    title: 'Rap — Clássicos e Regionais (EUA)',
    genre: 'rap',
    items: [
      'Old School Hip-Hop',
      'Golden Age Hip-Hop',
      'Boom Bap',
      'East Coast Hip-Hop',
      'West Coast Hip-Hop',
      'G-Funk',
      'Gangsta Rap',
      'Dirty South / Southern Hip-Hop',
      'Crunk',
      'Hyphy',
      'Memphis Rap',
      'Chopped and Screwed',
      'Miami Bass'
    ]
  },
  {
    id: 'rap-trap-drill',
    title: 'Rap — Trap, Drill e Contemporâneos',
    genre: 'rap',
    items: [
      'Trap',
      'Latin Trap',
      'Drill (Chicago Drill, UK Drill, Brooklyn Drill)',
      'Plugg / Pluggnb',
      'Rage / Hyperpop Rap',
      'SoundCloud Rap / Mumble Rap',
      'Emo Rap',
      'Phonk / Drift Phonk',
      'Cloud Rap',
      'Abstract Hip-Hop',
      'Experimental / Industrial Hip-Hop'
    ]
  },
  {
    id: 'rap-lirica-estilo',
    title: 'Rap — Lírica, Estilo e Musicalidade',
    genre: 'rap',
    items: [
      'Conscious Rap (Rap Consciente)',
      'Jazz Rap',
      'Lo-Fi Hip-Hop',
      'Alternative Hip-Hop',
      'Pop Rap',
      'Melodic Rap',
      'Comedy Rap / Nerdcore',
      'Battle Rap / Freestyle',
      'Grime (Reino Unido)',
      'Afroswing / Afro-Trap'
    ]
  },
  {
    id: 'rap-brasil',
    title: 'Rap — Nacionais (Brasil)',
    genre: 'rap',
    items: [
      'Rap Nacional (Old School / Clássico)',
      'Trap BR',
      'Drill BR',
      'Boom Bap BR / Rap Underground',
      'Rap Acústico / Poesia Acústica',
      'Rap Gospel',
      'Mangue Rap / Regional',
      'Geek Rap / Nerd Rap'
    ]
  },
  {
    id: 'fusoes-rock-rap',
    title: 'Fusões — Onde o Rock encontra o Rap',
    genre: 'fusion',
    items: [
      'Rap Rock',
      'Rap Metal',
      'Nu Metal',
      'Trap Metal',
      'Punk Rap',
      'Funk Rock',
      'Horrorcore',
      'Industrial Hip-Hop',
      'Skate Rap / Crossover'
    ]
  }
];

// Mapeia faixas originais de data.js para os nomes completos dos subgeneros
window.CURATED_SUBGENRE_ALIASES = {
  'rock-deftones-be-quiet': 'Shoegaze',
  'rock-qotsa-no-one-knows': 'Doom Metal / Sludge Metal / Stoner Rock',
  'rock-aic-nutshell': 'Grunge',
  'rock-turnstile-mystery': 'Hardcore Punk',
  'rock-arctic-ru-mine': 'Indie Rock',
  'rock-pink-floyd-time': 'Progressive Rock (Prog Rock)',
  'rock-joy-division-disorder': 'Post-Punk',
  'rock-soundgarden-black-hole': 'Grunge',
  'rock-cbjr-zoio-de-lula': 'Skate Rap / Crossover',
  'rock-tame-impala-elephant': 'Psychedelic Rock (Psicodélico)',
  'rock-ratm-bulls-on-parade': 'Rap Metal',
  'rock-the-strokes-reptilia': 'Indie Rock',
  'rap-racionais-cap4': 'Rap Nacional (Old School / Clássico)',
  'rap-sabotage-um-bom-lugar': 'Rap Nacional (Old School / Clássico)',
  'rap-kendrick-maad-city': 'West Coast Hip-Hop',
  'rap-mfdoom-rapp-snitch': 'Abstract Hip-Hop',
  'rap-nas-ny-state': 'Boom Bap',
  'rap-tyler-new-magic-wand': 'Experimental / Industrial Hip-Hop',
  'rap-djonga-olho-de-tigre': 'Boom Bap BR / Rap Underground',
  'rap-jid-surround-sound': 'Conscious Rap (Rap Consciente)',
  'rap-atcq-electric-relaxation': 'Jazz Rap',
  'rap-outkast-atliens': 'Dirty South / Southern Hip-Hop',
  'rap-travis-90210': 'Trap',
  'rap-emicida-levanta-e-anda': 'Boom Bap BR / Rap Underground'
};

// Faixas extras verificadas no YouTube para cobrir 100% dos 108 subgêneros no Me Surpreenda
window.SURPRISE_TRACKS = [
  // Rock - Clássicos e Raízes
  { id: 'sg-rock-50s', title: 'Johnny B. Goode', artist: 'Chuck Berry', year: 1958, genre: 'rock', subgenre: 'Rock and Roll (anos 50)', vibe: 'Clássico', youtubeId: '6swgiM9vSEE', whyListen: 'O riff de guitarra que praticamente fundou o rock and roll moderno.', palette: ['#3b0a0a', '#ff4438'] },
  { id: 'sg-rockabilly', title: 'Stray Cat Strut', artist: 'Stray Cats', year: 1981, genre: 'rock', subgenre: 'Rockabilly', vibe: 'Energético', youtubeId: 'mbAyj1h9vI0', whyListen: 'Baixo acústico estalado, guitarra vintage e estilo rockabilly puro.', palette: ['#2c1635', '#f97316'] },
  { id: 'sg-blues-rock', title: 'Pride and Joy', artist: 'Stevie Ray Vaughan', year: 1983, genre: 'rock', subgenre: 'Blues Rock', vibe: 'Energético', youtubeId: 'I3MTGhRC82s', whyListen: 'Pegada texana incendiária e timbre de Stratocaster inigualável.', palette: ['#1c1917', '#ea580c'] },
  { id: 'sg-folk-rock', title: 'Like a Rolling Stone', artist: 'Bob Dylan', year: 1965, genre: 'rock', subgenre: 'Folk Rock', vibe: 'Clássico', youtubeId: 'IwOfCgkyEj0', whyListen: 'Poesia folk eletrificada que transformou a composição no rock.', palette: ['#1e293b', '#f59e0b'] },
  { id: 'sg-surf-rock', title: 'Misirlou', artist: 'Dick Dale', year: 1962, genre: 'rock', subgenre: 'Surf Rock', vibe: 'Energético', youtubeId: 'MXB6T55oytE', whyListen: 'Tremolo frenético com reverb de mola no máximo — clássico absoluto do surf rock.', palette: ['#0c4a6e', '#fb923c'] },
  { id: 'sg-garage-rock', title: 'Have Love Will Travel', artist: 'The Sonics', year: 1965, genre: 'rock', subgenre: 'Garage Rock', vibe: 'Pesado', youtubeId: 'SV9N7TbIzcE', whyListen: 'Distorção crua e vocais rasgados direto dos anos 60 — pré-punk na veia.', palette: ['#3f0d12', '#ef4444'] },
  { id: 'sg-pub-rock', title: 'She Does It Right', artist: 'Dr. Feelgood', year: 1975, genre: 'rock', subgenre: 'Pub Rock', vibe: 'Energético', youtubeId: 'iHm7uIC84YM', whyListen: 'R&B suado e guitarra cortante direto dos pubs ingleses que inspiraram o punk.', palette: ['#1f2937', '#f43f5e'] },
  { id: 'sg-southern-rock', title: 'Free Bird', artist: 'Lynyrd Skynyrd', year: 1973, genre: 'rock', subgenre: 'Southern Rock', vibe: 'Clássico', youtubeId: '0LwcvjNJTuM', whyListen: 'Começa como balada emotiva e explode num dos maiores solos de guitarra da história.', palette: ['#292524', '#f97316'] },
  { id: 'sg-heartland-rock', title: 'Born to Run', artist: 'Bruce Springsteen', year: 1975, genre: 'rock', subgenre: 'Heartland Rock', vibe: 'Clássico', youtubeId: 'IxuThNgl3YA', whyListen: 'Hino épico de estrada com parede sonora, saxofone e refrão gigantesco.', palette: ['#1e1b4b', '#ef4444'] },

  // Rock - Psicodélico, Progressivo e Experimental
  { id: 'sg-psychedelic-rock', title: 'Purple Haze', artist: 'Jimi Hendrix', year: 1967, genre: 'rock', subgenre: 'Psychedelic Rock (Psicodélico)', vibe: 'Clássico', youtubeId: 'WGoDaYjdfSg', whyListen: 'Fuzz histórico e criatividade que reinventou o que uma guitarra pode fazer.', palette: ['#3b0764', '#f43f5e'] },
  { id: 'sg-acid-rock', title: 'Break On Through (To the Other Side)', artist: 'The Doors', year: 1967, genre: 'rock', subgenre: 'Acid Rock', vibe: 'Noturno', youtubeId: 'gdnzBNMfZfo', whyListen: 'Órgão hipnótico, batida bossa-rock e intensidade lisérgica de Jim Morrison.', palette: ['#1e1b4b', '#dc2626'] },
  { id: 'sg-space-rock', title: 'Silver Machine', artist: 'Hawkwind', year: 1972, genre: 'rock', subgenre: 'Space Rock', vibe: 'Energético', youtubeId: 'HdTFeW8FCto', whyListen: 'Sintetizadores cósmicos e peso proto-metal com Lemmy nos vocais.', palette: ['#0f172a', '#a855f7'] },
  { id: 'sg-krautrock', title: 'Hallogallo', artist: 'NEU!', year: 1972, genre: 'rock', subgenre: 'Krautrock', vibe: 'Noturno', youtubeId: 'zndpi8tNZyQ', whyListen: 'Batida motorik hipnótica de 10 minutos que influenciou Bowie, Radiohead e o pós-punk.', palette: ['#18181b', '#f59e0b'] },
  { id: 'sg-art-rock', title: 'Heroes', artist: 'David Bowie', year: 1977, genre: 'rock', subgenre: 'Art Rock', vibe: 'Introspectivo', youtubeId: 'lXgkuM2NhYI', whyListen: 'Guitarra flutuante de Robert Fripp e crescente vocal inesquecível da fase Berlim.', palette: ['#1e293b', '#fb7185'] },
  { id: 'sg-math-rock', title: 'Never Meant', artist: 'American Football', year: 1999, genre: 'rock', subgenre: 'Math Rock', vibe: 'Introspectivo', youtubeId: '_NfnXdXpjL0', whyListen: 'Guitarras limpas em compassos quebrados que definiram o math rock e o midwest emo.', palette: ['#0f172a', '#38bdf8'] },
  { id: 'sg-post-rock', title: 'Your Hand in Mine', artist: 'Explosions in the Sky', year: 2003, genre: 'rock', subgenre: 'Post-Rock', vibe: 'Introspectivo', youtubeId: '4jqcVdEJkFM', whyListen: 'Instrumental cinematográfico que cresce em ondas emocionais sem precisar de uma palavra.', palette: ['#172554', '#fb923c'] },
  { id: 'sg-noise-rock', title: 'Teen Age Riot', artist: 'Sonic Youth', year: 1988, genre: 'rock', subgenre: 'Experimental / Noise Rock', vibe: 'Energético', youtubeId: 'tPytYrYqDbA', whyListen: 'Afinações alternativas, microfonia controlada e melodia viciante do underground de NY.', palette: ['#312e81', '#ef4444'] },
  { id: 'sg-shoegaze', title: 'Only Shallow', artist: 'My Bloody Valentine', year: 1991, genre: 'rock', subgenre: 'Shoegaze', vibe: 'Noturno', youtubeId: 'FyYMzEplnfU', whyListen: 'Muralha de guitarras etéreas e distorcidas que batizou o shoegaze.', palette: ['#4c0519', '#f472b6'] },
  { id: 'sg-dream-pop', title: 'Heaven or Las Vegas', artist: 'Cocteau Twins', year: 1990, genre: 'rock', subgenre: 'Dream Pop', vibe: 'Noturno', youtubeId: '6KnYw4EwYGc', whyListen: 'Vocais celestiais e guitarras banhadas em chorus — o ápice sonhador do dream pop.', palette: ['#2e1065', '#38bdf8'] },

  // Rock - Hard Rock e Heavy Metal
  { id: 'sg-hard-rock', title: 'Back in Black', artist: 'AC/DC', year: 1980, genre: 'rock', subgenre: 'Hard Rock', vibe: 'Clássico', youtubeId: 'pAgnJDJN4VA', whyListen: 'Um dos riffs mais icônicos da história do hard rock com groove impecável.', palette: ['#09090b', '#ef4444'] },
  { id: 'sg-glam-rock', title: 'Kickstart My Heart', artist: 'Mötley Crüe', year: 1989, genre: 'rock', subgenre: 'Glam Rock / Hair Metal', vibe: 'Energético', youtubeId: 'ybcxIpb-R_0', whyListen: 'Adrenalina pura dos anos 80 em velocidade máxima.', palette: ['#450a0a', '#f97316'] },
  { id: 'sg-arena-rock', title: 'Bohemian Rhapsody', artist: 'Queen', year: 1975, genre: 'rock', subgenre: 'Arena Rock', vibe: 'Clássico', youtubeId: 'fJ9rUzIMcZQ', whyListen: 'Ópera, balada e hard rock unidos na obra-prima definitiva do rock de arena.', palette: ['#1e1b4b', '#facc15'] },
  { id: 'sg-heavy-metal', title: 'Paranoid', artist: 'Black Sabbath', year: 1970, genre: 'rock', subgenre: 'Heavy Metal (Clássico)', vibe: 'Pesado', youtubeId: '0qanF-91aJo', whyListen: 'O cartão de visitas sombrio e direto dos criadores do heavy metal.', palette: ['#18181b', '#dc2626'] },
  { id: 'sg-thrash-metal', title: 'Master of Puppets', artist: 'Metallica', year: 1986, genre: 'rock', subgenre: 'Thrash Metal', vibe: 'Pesado', youtubeId: '2f1Ny74_ou0', whyListen: 'Riffs cirúrgicos em palhetada alternada e dinâmica épica do thrash metal.', palette: ['#27272a', '#ef4444'] },
  { id: 'sg-death-metal', title: 'Crystal Mountain', artist: 'Death', year: 1995, genre: 'rock', subgenre: 'Death Metal (Melodic, Technical, Brutal)', vibe: 'Pesado', youtubeId: 'q94MrZdTMXg', whyListen: 'Técnica refinada, peso brutal e melodias memoráveis de Chuck Schuldiner.', palette: ['#1f1229', '#b91c1c'] },
  { id: 'sg-black-metal', title: 'Dream House', artist: 'Deafheaven', year: 2013, genre: 'rock', subgenre: 'Black Metal (Atmospheric, Depressive/DSBM)', vibe: 'Pesado', youtubeId: 'CtrqBYSZvMU', whyListen: 'Black metal atmosférico fundido com paredes sonoras melancólicas e catárticas.', palette: ['#4c0519', '#fb7185'] },
  { id: 'sg-power-metal', title: 'I Want Out', artist: 'Helloween', year: 1988, genre: 'rock', subgenre: 'Power Metal', vibe: 'Energético', youtubeId: 'KMhL9NZ0Kdw', whyListen: 'Guitarras gêmeas velozes e refrão épico que moldaram o power metal europeu.', palette: ['#1e3a8a', '#f59e0b'] },
  { id: 'sg-prog-metal', title: 'Schism', artist: 'Tool', year: 2001, genre: 'rock', subgenre: 'Progressive Metal', vibe: 'Noturno', youtubeId: 'MM62wjLrgmA', whyListen: 'Linha de baixo hipnótica em compassos ímpares e precisão hipnotizante.', palette: ['#18181b', '#a855f7'] },
  { id: 'sg-symphonic-metal', title: 'Nemo', artist: 'Nightwish', year: 2004, genre: 'rock', subgenre: 'Symphonic Metal', vibe: 'Introspectivo', youtubeId: 'kIBdpFJyFkc', whyListen: 'Orquestrações grandiosas, peso metálico e vocais líricos marcantes.', palette: ['#0f172a', '#60a5fa'] },
  { id: 'sg-gothic-metal', title: 'Black No. 1', artist: 'Type O Negative', year: 1993, genre: 'rock', subgenre: 'Gothic Metal', vibe: 'Noturno', youtubeId: '0KPNdR0fHew', whyListen: 'Voz barítono profunda, clima sombrio e peso lento irresistível.', palette: ['#052e16', '#22c55e'] },
  { id: 'sg-folk-metal', title: 'Inis Mona', artist: 'Eluveitie', year: 2008, genre: 'rock', subgenre: 'Folk Metal', vibe: 'Energético', youtubeId: 'iijKLHCQw5o', whyListen: 'Gaitas de fole, flautas celtas e guitarras pesadas em perfeita harmonia.', palette: ['#14532d', '#f59e0b'] },
  { id: 'sg-industrial-metal', title: 'Du Hast', artist: 'Rammstein', year: 1997, genre: 'rock', subgenre: 'Industrial Metal', vibe: 'Pesado', youtubeId: 'W3q8Od5qJio', whyListen: 'Sintetizadores mecânicos, riff marcial e impacto industrial instantâneo.', palette: ['#27272a', '#f97316'] },
  { id: 'sg-groove-metal', title: 'Walk', artist: 'Pantera', year: 1992, genre: 'rock', subgenre: 'Groove Metal', vibe: 'Pesado', youtubeId: 'AkFqg5wAuFk', whyListen: 'Peso cadenciado esmagador com o riff mais marcante de Dimebag Darrell.', palette: ['#1c1917', '#dc2626'] },
  { id: 'sg-metalcore', title: 'Shadow Moses', artist: 'Bring Me The Horizon', year: 2013, genre: 'rock', subgenre: 'Metalcore / Deathcore', vibe: 'Pesado', youtubeId: '-k9qDxyxS3s', whyListen: 'Breakdowns gigantes, vocais rasgados e refrão de estádio no metalcore moderno.', palette: ['#1e1b4b', '#ef4444'] },

  // Rock - Punk e Alternativo
  { id: 'sg-punk-rock', title: 'Blitzkrieg Bop', artist: 'Ramones', year: 1976, genre: 'rock', subgenre: 'Punk Rock', vibe: 'Energético', youtubeId: 'skdE0KAFCEA', whyListen: 'Três acordes, menos de três minutos e o grito "Hey Ho, Let\'s Go" que mudou tudo.', palette: ['#3f0d12', '#ff4438'] },
  { id: 'sg-pop-punk', title: 'Basket Case', artist: 'Green Day', year: 1994, genre: 'rock', subgenre: 'Pop Punk', vibe: 'Energético', youtubeId: 'NUTGr5t3MoY', whyListen: 'Melodia grudenta com energia punk acelerada que levou o estilo ao mundo inteiro.', palette: ['#14532d', '#fbbf24'] },
  { id: 'sg-hardcore-punk', title: 'Banned in D.C.', artist: 'Bad Brains', year: 1982, genre: 'rock', subgenre: 'Hardcore Punk', vibe: 'Pesado', youtubeId: 'gnWKhq8l_5c', whyListen: 'Velocidade absurda e virtuosismo visceral dos pioneiros do hardcore punk.', palette: ['#713f12', '#ef4444'] },
  { id: 'sg-post-hardcore', title: 'Waiting Room', artist: 'Fugazi', year: 1988, genre: 'rock', subgenre: 'Post-Hardcore', vibe: 'Energético', youtubeId: 'SGJFWirQ3ks', whyListen: 'Linha de baixo inesquecível e pausas tensionadas que abriram o caminho do post-hardcore.', palette: ['#18181b', '#f43f5e'] },
  { id: 'sg-skate-punk', title: 'Linoleum', artist: 'NOFX', year: 1994, genre: 'rock', subgenre: 'Skate Punk', vibe: 'Energético', youtubeId: '6axOY4PBusk', whyListen: 'Bateria veloz e energia de pista de skate no clássico absoluto do skate punk.', palette: ['#1e293b', '#f97316'] },
  { id: 'sg-crust-punk', title: 'Hear Nothing See Nothing Say Nothing', artist: 'Discharge', year: 1982, genre: 'rock', subgenre: 'Crust Punk / D-Beat', vibe: 'Pesado', youtubeId: 'nsp0DMipMpI', whyListen: 'A batida D-Beat crua e feroz que batizou toda uma vertente do punk extremo.', palette: ['#09090b', '#a1a1aa'] },
  { id: 'sg-new-wave', title: 'Psycho Killer', artist: 'Talking Heads', year: 1977, genre: 'rock', subgenre: 'New Wave', vibe: 'Noturno', youtubeId: 'CJ54eImz88w', whyListen: 'Baixo minimalista, tensão nervosa e genialidade art-pop da new wave.', palette: ['#1e1b4b', '#fb7185'] },
  { id: 'sg-gothic-rock', title: 'A Forest', artist: 'The Cure', year: 1980, genre: 'rock', subgenre: 'Gothic Rock (Goth)', vibe: 'Noturno', youtubeId: 'xik-y0xlpZ0', whyListen: 'Atmosfera fria, baixo pulsante e guitarras sombrias no ápice do rock gótico.', palette: ['#0f172a', '#6366f1'] },
  { id: 'sg-alt-rock', title: 'Paranoid Android', artist: 'Radiohead', year: 1997, genre: 'rock', subgenre: 'Alternative Rock (Rock Alternativo)', vibe: 'Introspectivo', youtubeId: 'fHiGbolFFGw', whyListen: 'Suíte moderna cheia de viradas, paranoia digital e guitarras cortantes.', palette: ['#0c4a6e', '#94a3b8'] },
  { id: 'sg-britpop', title: "Don't Look Back in Anger", artist: 'Oasis', year: 1995, genre: 'rock', subgenre: 'Britpop', vibe: 'Clássico', youtubeId: 'cmpRLQZkTb8', whyListen: 'Piano nostálgico e refrão feito para cantar em coro — essência pura do britpop.', palette: ['#1e3a8a', '#facc15'] },
  { id: 'sg-emo', title: 'Helena', artist: 'My Chemical Romance', year: 2004, genre: 'rock', subgenre: 'Emo / Midwest Emo / Screamo', vibe: 'Energético', youtubeId: 'UCCyoocDxBA', whyListen: 'Drama teatral, guitarras urgentes e emoção à flor da pele dos anos 2000.', palette: ['#450a0a', '#f43f5e'] },
  { id: 'sg-j-rock', title: 'Haruka Kanata', artist: 'ASIAN KUNG-FU GENERATION', year: 2002, genre: 'rock', subgenre: 'J-Rock (Japanese Rock)', vibe: 'Energético', youtubeId: 'nJ6A6GC_ki4', whyListen: 'Baixo marcante, energia indie-punk japonesa e refrão explosivo.', palette: ['#1e293b', '#38bdf8'] },

  // Rock - Nacionais e Regionais
  { id: 'sg-brock-80', title: 'Tempo Perdido', artist: 'Legião Urbana', year: 1986, genre: 'rock', subgenre: 'BRock (Rock Nacional anos 80)', vibe: 'Clássico', youtubeId: 'M4uG1MmZVl0', whyListen: 'Letra atemporal e clima pós-punk que marcou o auge do rock brasileiro nos anos 80.', palette: ['#1e293b', '#ef4444'] },
  { id: 'sg-samba-rock', title: 'Ponta de Lança Africano (Umbabarauma)', artist: 'Jorge Ben Jor', year: 1976, genre: 'rock', subgenre: 'Samba Rock', vibe: 'Energético', youtubeId: 'GEo27HLd79Q', whyListen: 'Violão percussivo e swing contagiante — a obra-prima do samba rock brasileiro.', palette: ['#14532d', '#facc15'] },
  { id: 'sg-manguebeat', title: 'Da Lama ao Caos', artist: 'Chico Science & Nação Zumbi', year: 1994, genre: 'rock', subgenre: 'Manguebeat', vibe: 'Pesado', youtubeId: 'jDI5rZCntPc', whyListen: 'Alfaias de maracatu com guitarra pesada e rima afiada direto do Recife.', palette: ['#3f2e18', '#f97316'] },
  { id: 'sg-tropicalia', title: 'A Minha Menina', artist: 'Os Mutantes', year: 1968, genre: 'rock', subgenre: 'Tropicália / Rock Psicodélico Brasileiro', vibe: 'Clássico', youtubeId: 'XIbJylD_c84', whyListen: 'Fuzz psicodélico tropical e inventividade que encantou o mundo todo.', palette: ['#3b0764', '#facc15'] },
  { id: 'sg-rock-gaucho', title: 'Infinita Highway', artist: 'Engenheiros do Hawaii', year: 1987, genre: 'rock', subgenre: 'Rock Gaúcho', vibe: 'Introspectivo', youtubeId: 'fTpgaQNHKwg', whyListen: 'Letra filosófica, clima progressivo e um dos grandes hinos do rock gaúcho.', palette: ['#0f172a', '#38bdf8'] },
  { id: 'sg-rock-rural', title: 'Casa no Campo', artist: 'Sá, Rodrix & Guarabyra', year: 1972, genre: 'rock', subgenre: 'Rock Rural', vibe: 'Introspectivo', youtubeId: 'SSv-hKgVmbI', whyListen: 'Viola caipira, folk e rock brasileiro criando a trilha sonora do rock rural.', palette: ['#3f2e18', '#4ade80'] },

  // Rap - Clássicos e Regionais (EUA)
  { id: 'sg-old-school-rap', title: 'The Message', artist: 'Grandmaster Flash & The Furious Five', year: 1982, genre: 'rap', subgenre: 'Old School Hip-Hop', vibe: 'Clássico', youtubeId: 'gYMkEMCHtJ4', whyListen: 'O marco zero da crônica social no hip-hop com batida eletrônica clássica.', palette: ['#1e1b4b', '#f59e0b'] },
  { id: 'sg-golden-age-rap', title: 'Paid in Full', artist: 'Eric B. & Rakim', year: 1987, genre: 'rap', subgenre: 'Golden Age Hip-Hop', vibe: 'Clássico', youtubeId: 'E7t8eoA_1jQ', whyListen: 'Rakim elevou a técnica de rimas internas e flow para outro patamar na Era de Ouro.', palette: ['#172554', '#eab308'] },
  { id: 'sg-east-coast-rap', title: 'C.R.E.A.M.', artist: 'Wu-Tang Clan', year: 1993, genre: 'rap', subgenre: 'East Coast Hip-Hop', vibe: 'Noturno', youtubeId: 'PBwAxmrE194', whyListen: 'Sample melancólico de soul e versos crus de Staten Island — pilar do rap da Costa Leste.', palette: ['#18181b', '#facc15'] },
  { id: 'sg-g-funk', title: 'Regulate', artist: 'Warren G ft. Nate Dogg', year: 1994, genre: 'rap', subgenre: 'G-Funk', vibe: 'Noturno', youtubeId: '1plPyJdXKIY', whyListen: 'Sintetizador agudo clássico, groove relaxado e refrão aveludado do G-Funk californiano.', palette: ['#1e1b4b', '#a855f7'] },
  { id: 'sg-gangsta-rap', title: 'Straight Outta Compton', artist: 'N.W.A', year: 1988, genre: 'rap', subgenre: 'Gangsta Rap', vibe: 'Pesado', youtubeId: 'TMZi25Pq3T8', whyListen: 'Explosão crua da Costa Oeste com produção de Dr. Dre que sacudiu a indústria.', palette: ['#18181b', '#ef4444'] },
  { id: 'sg-crunk', title: 'Get Low', artist: 'Lil Jon & The East Side Boyz', year: 2002, genre: 'rap', subgenre: 'Crunk', vibe: 'Energético', youtubeId: 'IYH7_GzP4Tg', whyListen: '808 pesado, gritos de pista e energia caótica do crunk de Atlanta.', palette: ['#450a0a', '#f59e0b'] },
  { id: 'sg-hyphy', title: 'Tell Me When To Go', artist: 'E-40', year: 2006, genre: 'rap', subgenre: 'Hyphy', vibe: 'Energético', youtubeId: '2GZbaXdK8Js', whyListen: 'Batida saltitante da Bay Area e gírias icônicas do movimento hyphy.', palette: ['#3b0764', '#facc15'] },
  { id: 'sg-memphis-rap', title: 'Stay Fly', artist: 'Three 6 Mafia', year: 2005, genre: 'rap', subgenre: 'Memphis Rap', vibe: 'Noturno', youtubeId: 'vBjzAdpZzf0', whyListen: 'Clima hipnótico, sample acelerado e cadência sombria que influenciou todo o trap atual.', palette: ['#2e1065', '#c084fc'] },
  { id: 'sg-chopped-screwed', title: 'June 27', artist: 'DJ Screw', year: 1996, genre: 'rap', subgenre: 'Chopped and Screwed', vibe: 'Noturno', youtubeId: 'DZeu29nOwjw', whyListen: 'Pitch desacelerado e cortes hipnóticos direto de Houston na lenda do chopped & screwed.', palette: ['#3b0764', '#a855f7'] },
  { id: 'sg-miami-bass', title: 'Whoomp! (There It Is)', artist: 'Tag Team', year: 1993, genre: 'rap', subgenre: 'Miami Bass', vibe: 'Energético', youtubeId: 'ffCEr327W44', whyListen: 'Subgrave 808 pulsante e espírito festeiro do Miami Bass que também inspirou o funk carioca.', palette: ['#0c4a6e', '#f472b6'] },

  // Rap - Trap, Drill e Contemporâneos
  { id: 'sg-latin-trap', title: 'Chambea', artist: 'Bad Bunny', year: 2017, genre: 'rap', subgenre: 'Latin Trap', vibe: 'Pesado', youtubeId: 'gpIBmED4oss', whyListen: 'Grave pesado em espanhol e atitude de ringue no boom do latin trap.', palette: ['#3b0764', '#ef4444'] },
  { id: 'sg-drill', title: 'Dior', artist: 'Pop Smoke', year: 2019, genre: 'rap', subgenre: 'Drill (Chicago Drill, UK Drill, Brooklyn Drill)', vibe: 'Pesado', youtubeId: 'oorVWW9ywG0', whyListen: '808 deslizante, voz grave rasgada e energia inconfundível do Brooklyn Drill.', palette: ['#0f172a', '#60a5fa'] },
  { id: 'sg-pluggnb', title: 'Location', artist: 'Playboi Carti', year: 2017, genre: 'rap', subgenre: 'Plugg / Pluggnb', vibe: 'Noturno', youtubeId: '39XR4EXFz5Y', whyListen: 'Sintetizadores flutuantes e batida espacial que definiram a estética plugg.', palette: ['#2e1065', '#e879f9'] },
  { id: 'sg-rage-rap', title: 'Miss The Rage', artist: 'Trippie Redd & Playboi Carti', year: 2021, genre: 'rap', subgenre: 'Rage / Hyperpop Rap', vibe: 'Energético', youtubeId: 'e9u0HmXLPmA', whyListen: 'Sintetizadores saturados e explosão futurista que consolidaram o rage rap.', palette: ['#4c1d95', '#f43f5e'] },
  { id: 'sg-soundcloud-rap', title: 'XO Tour Llif3', artist: 'Lil Uzi Vert', year: 2017, genre: 'rap', subgenre: 'SoundCloud Rap / Mumble Rap', vibe: 'Noturno', youtubeId: 'WrsFXgQk5UI', whyListen: 'Refrão melódico sombrio e energia rockstar da geração SoundCloud.', palette: ['#1e1b4b', '#c084fc'] },
  { id: 'sg-emo-rap', title: 'Lucid Dreams', artist: 'Juice WRLD', year: 2018, genre: 'rap', subgenre: 'Emo Rap', vibe: 'Introspectivo', youtubeId: 'mzB1VGEGcSU', whyListen: 'Melodia vulnerável sobre sample de Sting que definiu o emo rap moderno.', palette: ['#1e1b4b', '#818cf8'] },
  { id: 'sg-phonk', title: 'Murder In My Mind', artist: 'KORDHELL', year: 2022, genre: 'rap', subgenre: 'Phonk / Drift Phonk', vibe: 'Pesado', youtubeId: 'w-sQRS-Lc9k', whyListen: 'Cowbell distorcido, vocais de Memphis e grave agressivo do drift phonk.', palette: ['#3b0764', '#f43f5e'] },
  { id: 'sg-cloud-rap', title: 'L$D', artist: 'A$AP Rocky', year: 2015, genre: 'rap', subgenre: 'Cloud Rap', vibe: 'Noturno', youtubeId: 'Gx4JEBwVlXo', whyListen: 'Produção nebulosa, psicodélica e envolvente — referência máxima do cloud rap.', palette: ['#311042', '#e879f9'] },
  { id: 'sg-exp-industrial-rap', title: 'Get Got', artist: 'Death Grips', year: 2012, genre: 'rap', subgenre: 'Experimental / Industrial Hip-Hop', vibe: 'Pesado', youtubeId: 'HIrKSqb4H4A', whyListen: 'Batidas abrasivas, ruído eletrônico e intensidade punk-industrial sem concessões.', palette: ['#18181b', '#f4f4f8'] },

  // Rap - Lírica, Estilo e Musicalidade
  { id: 'sg-conscious-rap', title: 'Alright', artist: 'Kendrick Lamar', year: 2015, genre: 'rap', subgenre: 'Conscious Rap (Rap Consciente)', vibe: 'Energético', youtubeId: 'Z-48u_uWMHY', whyListen: 'Jazz, crítica social e refrão de resistência produzido por Pharrell.', palette: ['#18181b', '#a855f7'] },
  { id: 'sg-lofi-hiphop', title: 'Feather', artist: 'Nujabes', year: 2005, genre: 'rap', subgenre: 'Lo-Fi Hip-Hop', vibe: 'Introspectivo', youtubeId: 'hQ5x8pHoIPA', whyListen: 'Piano suave, batida quente e lirismo leve do padrinho do lo-fi hip-hop.', palette: ['#0f172a', '#38bdf8'] },
  { id: 'sg-alt-hiphop', title: 'Feel Good Inc.', artist: 'Gorillaz', year: 2005, genre: 'rap', subgenre: 'Alternative Hip-Hop', vibe: 'Energético', youtubeId: 'HyHNuVaZJ-k', whyListen: 'Linha de baixo viciante e participação histórica do De La Soul.', palette: ['#1e1b4b', '#34d399'] },
  { id: 'sg-pop-rap', title: 'Stronger', artist: 'Kanye West', year: 2007, genre: 'rap', subgenre: 'Pop Rap', vibe: 'Energético', youtubeId: 'PsO6ZnUZI0g', whyListen: 'Sample eletrizante de Daft Punk com produção de arena que definiu o pop rap.', palette: ['#311042', '#e879f9'] },
  { id: 'sg-melodic-rap', title: 'rockstar', artist: 'Post Malone ft. 21 Savage', year: 2017, genre: 'rap', subgenre: 'Melodic Rap', vibe: 'Noturno', youtubeId: 'UceaB4D0jpo', whyListen: 'Voz carregada de melodia sobre beat minimalista e atmosférico.', palette: ['#27272a', '#f59e0b'] },
  { id: 'sg-comedy-rap', title: 'White & Nerdy', artist: '"Weird Al" Yankovic', year: 2006, genre: 'rap', subgenre: 'Comedy Rap / Nerdcore', vibe: 'Energético', youtubeId: 'N9qYF9DZPdw', whyListen: 'Humor afiado, flow rápido e referências nerds clássicas.', palette: ['#1e3a8a', '#facc15'] },
  { id: 'sg-battle-rap', title: 'Lose Yourself', artist: 'Eminem', year: 2002, genre: 'rap', subgenre: 'Battle Rap / Freestyle', vibe: 'Energético', youtubeId: 'xFYQQPAOz7Y', whyListen: 'Tensão de batalha de MC, guitarra marcante e esquema de rimas cirúrgico.', palette: ['#18181b', '#f97316'] },
  { id: 'sg-grime', title: 'Shutdown', artist: 'Skepta', year: 2015, genre: 'rap', subgenre: 'Grime (Reino Unido)', vibe: 'Pesado', youtubeId: 'MQOG5BkY2Bc', whyListen: '140 BPM nervoso, sotaque londrino e energia pura das ruas do Reino Unido.', palette: ['#18181b', '#ef4444'] },
  { id: 'sg-afroswing', title: 'Afro Trap Part. 3 (Champions League)', artist: 'MHD', year: 2016, genre: 'rap', subgenre: 'Afroswing / Afro-Trap', vibe: 'Energético', youtubeId: 'zi1D0MKWHU0', whyListen: 'Percussão afro contagiante fundida com cadência trap francesa.', palette: ['#14532d', '#facc15'] },

  // Rap - Nacionais (Brasil)
  { id: 'sg-trap-br', title: 'Máquina do Tempo', artist: 'Matuê', year: 2020, genre: 'rap', subgenre: 'Trap BR', vibe: 'Noturno', youtubeId: 'ZPcG9PCfagM', whyListen: 'Produção polida, ambiência psicodélica e um dos maiores marcos do trap brasileiro.', palette: ['#3b0764', '#a855f7'] },
  { id: 'sg-drill-br', title: '60K', artist: 'Major RD', year: 2021, genre: 'rap', subgenre: 'Drill BR', vibe: 'Pesado', youtubeId: '1uMIWGF3Vz4', whyListen: 'Flow agressivo, 808 deslizante e identidade carioca no drill nacional.', palette: ['#18181b', '#f59e0b'] },
  { id: 'sg-boombap-br', title: 'Planos', artist: "BK'", year: 2018, genre: 'rap', subgenre: 'Boom Bap BR / Rap Underground', vibe: 'Introspectivo', youtubeId: 'V141wUSkTfk', whyListen: 'Lirismo refinado e musicalidade carioca num dos grandes discos do rap BR contemporâneo.', palette: ['#1e1b4b', '#38bdf8'] },
  { id: 'sg-poesia-acustica', title: 'Poesia Acústica #6 — Era Uma Vez', artist: 'Pineapple StormTV', year: 2018, genre: 'rap', subgenre: 'Rap Acústico / Poesia Acústica', vibe: 'Introspectivo', youtubeId: 'jK2k1P56Cno', whyListen: 'Violão acústico e versos melódicos reunindo grandes nomes da cena nacional.', palette: ['#3f2e18', '#fbbf24'] },
  { id: 'sg-rap-gospel', title: 'Árvore de Bons Frutos', artist: 'Pregador Luo', year: 2006, genre: 'rap', subgenre: 'Rap Gospel', vibe: 'Introspectivo', youtubeId: 'i4TG87O4K60', whyListen: 'Mensagem de fé e superação sobre boom bap clássico do Apocalipse 16.', palette: ['#172554', '#facc15'] },
  { id: 'sg-mangue-rap', title: 'Introdução I', artist: 'Faces do Subúrbio', year: 1998, genre: 'rap', subgenre: 'Mangue Rap / Regional', vibe: 'Energético', youtubeId: 'YhF3GXhaUFs', whyListen: 'Rap pernambucano misturado com embolada, percussão nordestina e atitude mangue.', palette: ['#3f2e18', '#f97316'] },
  { id: 'sg-geek-rap', title: 'Rap da Akatsuki', artist: '7 Minutoz', year: 2020, genre: 'rap', subgenre: 'Geek Rap / Nerd Rap', vibe: 'Energético', youtubeId: '-oYMo8k22Vw', whyListen: 'Fenômeno brasileiro do YouTube unindo narrativa de anime, cypher e produção pesada.', palette: ['#450a0a', '#ef4444'] },

  // Fusões — Onde o Rock encontra o Rap
  { id: 'sg-rap-rock', title: 'In the End', artist: 'Linkin Park', year: 2000, genre: 'fusion', subgenre: 'Rap Rock', vibe: 'Clássico', youtubeId: 'eVTXPUF4Oz4', whyListen: 'Piano melancólico, versos de Mike Shinoda e refrão explosivo de Chester Bennington.', palette: ['#1e1b4b', '#ff4438'] },
  { id: 'sg-nu-metal', title: 'Chop Suey!', artist: 'System of a Down', year: 2001, genre: 'fusion', subgenre: 'Nu Metal', vibe: 'Pesado', youtubeId: 'CSvFpBOe8eY', whyListen: 'Quebras abruptas de ritmo, vocais frenéticos e refrão catártico do nu metal.', palette: ['#450a0a', '#f59e0b'] },
  { id: 'sg-trap-metal', title: 'HEART ATTACK', artist: 'Scarlxrd', year: 2017, genre: 'fusion', subgenre: 'Trap Metal', vibe: 'Pesado', youtubeId: 'OC7cNS0GINo', whyListen: '808 estourado com vocais guturais rasgados — o ponto de choque entre trap e metal.', palette: ['#18181b', '#dc2626'] },
  { id: 'sg-punk-rap', title: 'Sabotage', artist: 'Beastie Boys', year: 1994, genre: 'fusion', subgenre: 'Punk Rap', vibe: 'Energético', youtubeId: 'z5rRZdiu1UE', whyListen: 'Baixo fuzz explosivo, grito punk e espírito hip-hop de Nova York.', palette: ['#3f0d12', '#facc15'] },
  { id: 'sg-funk-rock', title: 'Give It Away', artist: 'Red Hot Chili Peppers', year: 1991, genre: 'fusion', subgenre: 'Funk Rock', vibe: 'Energético', youtubeId: 'Mr_uHJPUlO8', whyListen: 'Groove elástico de Flea com vocais falados/rapeados de Anthony Kiedis.', palette: ['#1c1917', '#f97316'] },
  { id: 'sg-horrorcore', title: 'Insane in the Brain', artist: 'Cypress Hill', year: 1993, genre: 'fusion', subgenre: 'Horrorcore', vibe: 'Noturno', youtubeId: 'RijB8wnJCN0', whyListen: 'Batida pesada, clima psicótico e atitude crossover abraçada pelo público do rock.', palette: ['#052e16', '#a855f7'] },
  { id: 'sg-industrial-hiphop', title: 'Close Your Eyes (And Count to Fuck)', artist: 'Run The Jewels ft. Zack de la Rocha', year: 2014, genre: 'fusion', subgenre: 'Industrial Hip-Hop', vibe: 'Pesado', youtubeId: 'PkGwI7nGehA', whyListen: 'Batida industrial demolidora unindo Killer Mike, El-P e o vocalista do RATM.', palette: ['#1e1b4b', '#ef4444'] },
  { id: 'sg-skate-crossover', title: 'Institutionalized', artist: 'Suicidal Tendencies', year: 1983, genre: 'fusion', subgenre: 'Skate Rap / Crossover', vibe: 'Pesado', youtubeId: 'LoF_a0-7xVQ', whyListen: 'Monólogo falado frenético explodindo em crossover thrash e skate punk.', palette: ['#0f172a', '#fb7185'] }
];

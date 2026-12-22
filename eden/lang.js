/* lang.js: Eden in Brazilian Portuguese or English.
   The browser's language picks the first one (pt-* starts in Portuguese); the PT · EN button switches, and the choice is kept.
   ?lang=pt or ?lang=en forces one (for testing). The game writes its text in English: this layer translates whatever text
   reaches the page, piece by piece (the parts between tags, and the parts of a label between its " · "), and puts the English
   back when switched. On a phone the keyboard hints are first reworded to name the buttons (MOBILE.words), then translated. */
(() => {
const KEY = 'eden.lang';
const Qs = new URLSearchParams(location.search);
let lang = Qs.get('lang') || (() => { try { return localStorage.getItem(KEY); } catch (e) { return null; } })() ||
  ((navigator.languages || [navigator.language || '']).some(l => /^pt\b/i.test(l)) ? 'pt' : 'en');
if (lang !== 'pt') lang = 'en';

const PT = {
  // the page
  "Eden": "Éden", "Eden: a walk in Bosch's garden": "Éden: um passeio no jardim de Bosch",
  "Planting the garden…": "Plantando o jardim…", "Descending into the cavern…": "Descendo à caverna…",
  "or arrows to walk,": "ou setas para andar,", "to run, drag to look.": "para correr, arraste para olhar.",
  "or click to greet whoever is near.": "ou clique para cumprimentar quem estiver perto.",
  "before God to pay respects.": "diante de Deus para prestar homenagem.", "hides this.": "esconde isto.",
  "by a fruit tree or plant to eat its fruit. Thorns seal the dark door: only the strong get through.":
    "perto de uma árvore ou planta para comer seu fruto. Espinhos selam a porta escura: só os fortes passam.",
  "In the ponds you can swim: hold": "Nos lagos dá para nadar: segure",
  "by a fruit tree or plant to eat its fruit. Thorns seal the dark door: only the strong get through. In the ponds you can swim: hold":
    "perto de uma árvore ou planta para comer seu fruto. Espinhos selam a porta escura: só os fortes passam. Nos lagos dá para nadar: segure", "Space": "Espaço", "to dive.": "para mergulhar.",
  // who is who
  "God": "Deus", "Adam": "Adão", "Eve": "Eva",
  "The blue mountains": "As montanhas azuis", "The Prince of Hell": "O Príncipe do Inferno", "The Tree-Man": "O Homem-Árvore",
  "The ears with the knife": "As orelhas com a faca", "The harp": "A harpa", "The dragon tree": "A árvore-dragão",
  "The Fountain of Life": "A Fonte da Vida", "The owl": "A coruja", "The rock with the palm": "A rocha com a palmeira",
  "The serpent": "A serpente", "The rock of birds": "A rocha dos pássaros", "The giraffe": "A girafa", "The unicorn": "O unicórnio",
  "The elephant": "O elefante", "The deer": "O cervo", "The white deer": "O cervo branco", "The egret": "A garça-branca",
  "The swan": "O cisne", "The duck": "O pato", "The bear": "O urso", "The lion with its prey": "O leão com sua presa",
  "The boar": "O javali", "The porcupine": "O porco-espinho", "The cat with its mouse": "O gato com seu rato", "The rabbit": "O coelho",
  "The blackbird": "O melro", "The frog": "O sapo", "The hooded crow": "A gralha-cinzenta", "The crested bird": "O pássaro de crista",
  "The peacock-tailed crane": "O grou de cauda de pavão", "The curl-tailed pheasant": "O faisão de cauda enrolada",
  "The curl-tailed bird": "O pássaro de cauda enrolada", "The spiny bird": "O pássaro espinhoso", "The bird with the frog": "O pássaro com o sapo",
  "The kingfisher": "O martim-pescador", "The magpie": "A pega", "The red-tailed bird": "O pássaro de cauda vermelha",
  "The reading bird": "O pássaro leitor", "The blue bird": "O pássaro azul", "The monkey on the elephant": "O macaco no elefante",
  "The piglets": "Os leitões", "The long-eared hound": "O cão de orelhas compridas", "The walking lizard": "O lagarto que anda",
  "The grey beast at the pool": "A fera cinzenta do lago", "The winged fish": "O peixe alado", "The three-headed bird": "O pássaro de três cabeças",
  "The salamander": "A salamandra", "The resting ibex": "O íbex descansando", "A unicorn drinking": "Um unicórnio bebendo",
  "The ducks": "Os patos", "The black curl-tailed creature": "A criatura negra de cauda enrolada", "The white crested bird": "O pássaro branco de crista",
  "The long-tailed bird": "O pássaro de cauda longa", "The grey heron": "A garça-real", "The little kingfisher": "O pequeno martim-pescador",
  "The hurdy-gurdy": "A viela de roda", "The man in the drum": "O homem no tambor", "The choir": "O coro", "The singer": "O cantor",
  "The man with the music": "O homem com a partitura", "The open score": "A partitura aberta", "The mirror": "O espelho",
  "The knight and the hound": "O cavaleiro e o cão", "The pig-nun and the contract": "A porca-freira e o contrato",
  "The iron beetle": "O besouro de ferro", "The hunting hare": "A lebre caçadora", "The woman with the die": "A mulher com o dado", "The sleeper": "O adormecido",
  "The waterfall": "A cachoeira", "The spring of the Tree of Life": "A nascente da Árvore da Vida", "A pink fountain": "Uma fonte rosa",
  "The dragon's blood forest of Socotra": "A floresta de sangue-de-dragão de Socotra",
  "The wadi: an emerald stream in a red gorge": "O uádi: um riacho esmeralda num desfiladeiro vermelho",
  // what they say
  "Be fruitful, and multiply.": "Sede fecundos e multiplicai-vos.", "Every tree of the garden is yours, save one.": "Toda árvore do jardim é tua, menos uma.",
  "This is the morning of the world. Look around you.": "Esta é a manhã do mundo. Olha ao teu redor.",
  "He made her while I slept. I woke and there she was.": "Ele a fez enquanto eu dormia. Acordei e lá estava ela.",
  "Have you seen the giraffe? Its neck goes on for ever.": "Você já viu a girafa? O pescoço dela não acaba nunca.",
  "Everything here is new. Even the colours.": "Tudo aqui é novo. Até as cores.", "The fountain sings at night. Listen for it.": "A fonte canta à noite. Escute.",
  "Rise. In this garden no one needs to kneel.": "Levanta-te. Neste jardim ninguém precisa se ajoelhar.",
  "I see you. Go in peace, and mind the serpent.": "Eu te vejo. Vai em paz, e cuidado com a serpente.",
  "Your respect is received. Now go and enjoy the morning.": "Teu respeito foi recebido. Agora vai e aproveita a manhã.",
  "Kneeling again? Then I bless you again.": "Ajoelhado de novo? Então te abençoo de novo.",
  // the unicorn
  "The unicorn shakes its mane and wanders off to graze.": "O unicórnio sacode a crina e se afasta para pastar.",
  "You climb onto the unicorn. W to go, A and D to turn, Shift to gallop, R to climb down.": "Você monta no unicórnio. W para ir, A e D para virar, Shift para galopar, R para descer.",
  "You climb onto the unicorn. Push the thumbstick to go and turn, to its edge to gallop; Climb down to get off.": "Você monta no unicórnio. Empurre o direcional para ir e virar, até a borda para galopar; Descer para sair.",
  "The unicorn presses its warm nose into your hand.": "O unicórnio encosta o focinho quente na sua mão.",
  "The unicorn sighs and leans against you.": "O unicórnio suspira e se apoia em você.", "The unicorn nudges you for more.": "O unicórnio te cutuca pedindo mais.",
  "The unicorn kneels a little and looks back at you. Press R to climb on.": "O unicórnio se ajoelha um pouco e olha para você. Aperte R para montar.",
  "The unicorn kneels a little and looks back at you. Tap Ride to climb on.": "O unicórnio se ajoelha um pouco e olha para você. Toque em Montar para subir.",
  // gluttony
  "Gluttony": "Gula", "The Prince smells you": "O Príncipe sente seu cheiro", "strong enough to go down": "forte o bastante para descer",
  "Unspoilt": "Intacto", "Peckish": "Beliscando", "Sated": "Saciado", "Full": "Cheio", "Swollen": "Inchado", "Heavy": "Pesado",
  "Overripe": "Passado", "Bloated": "Estufado", "Rotting sweet": "Doce e podre",
  "Your arms feel strong.": "Seus braços ficam fortes.",
  "Juice runs down your chin. You feel stronger, and heavier.": "O suco escorre pelo seu queixo. Você se sente mais forte, e mais pesado.",
  "Strong enough to tear through thorns now. Your belly is tight as a drum.": "Forte o bastante para rasgar os espinhos agora. Sua barriga está esticada como um tambor.",
  "Your fingers are swelling, red and seedy.": "Seus dedos estão inchando, vermelhos e cheios de sementes.",
  "Every step is an effort. The sweetness will not leave your mouth.": "Cada passo é um esforço. A doçura não sai da sua boca.",
  "You can smell yourself: overripe fruit.": "Você sente o próprio cheiro: fruta passada.",
  "You are very strong, and very slow.": "Você está muito forte, e muito lento.", "You are more fruit than person.": "Você é mais fruta que gente.",
  "An apple tree": "Uma macieira", "The apple tree": "A macieira", "pick an apple": "colher uma maçã", "The apple": "A maçã",
  "A cherry tree": "Uma cerejeira", "The cherry tree": "A cerejeira", "pick cherries": "colher cerejas", "The cherries": "As cerejas",
  "A strawberry patch": "Um canteiro de morangos", "The strawberry patch": "O canteiro de morangos", "pick a strawberry": "colher um morango", "The strawberry": "O morango",
  "A blackberry bush": "Uma amoreira", "The blackberry bush": "A amoreira", "pick blackberries": "colher amoras", "The blackberries": "As amoras",
  "Watermelons on the vine": "Melancias no pé", "break open a watermelon": "abrir uma melancia", "The watermelon": "A melancia",
  "picked bare": "sem frutos", "There is nothing left on it.": "Não sobrou nada.", "You cannot fit another bite.": "Não cabe mais nenhuma mordida.",
  // the dark door, the shrine, hell
  "A small dark door": "Uma portinha escura", "A small dark door, sealed by thorns": "Uma portinha escura, selada por espinhos",
  "The way back to Eden": "O caminho de volta ao Éden", "The thorns": "Os espinhos", "The door": "A porta",
  "You tear the brambles away with your fruit-fed arms. The thorns rip your hands, and the door is open.": "Você arranca as sarças com seus braços nutridos de fruta. Os espinhos rasgam suas mãos, e a porta se abre.",
  "Thick brambles have grown over the door. You are not strong enough to tear them away.": "Sarças grossas cresceram sobre a porta. Você não é forte o bastante para arrancá-las.",
  "The shrine of penance": "O santuário da penitência", "The shrine": "O santuário",
  "You have nothing to give back. The water is still and clear.": "Você não tem nada a devolver. A água está parada e límpida.",
  "You kneel and give back a fruit. You are lighter, and weaker.": "Você se ajoelha e devolve uma fruta. Está mais leve, e mais fraco.",
  "A crack of daylight": "Uma fresta de luz do dia",
  "One by one, the souls raise the ladder to the Prince’s chair. At the top, his beak opens.": "Uma a uma, as almas erguem a escada até a cadeira do Príncipe. No alto, o bico dele se abre.",
  "The door slams shut behind you. Somewhere above, the Prince sniffs the air. Find the crack of daylight beyond his chair.": "A porta bate atrás de você. Em algum lugar acima, o Príncipe fareja o ar. Encontre a fresta de luz além da cadeira dele.",
  "The door slams shut. The Prince turns his head: he can smell every fruit you ate. Find the crack of daylight beyond his chair, fast.": "A porta bate. O Príncipe vira a cabeça: ele sente o cheiro de cada fruta que você comeu. Encontre a fresta de luz além da cadeira dele, rápido.",
  "It has sealed itself behind you. There must be another way out.": "Ela se fechou atrás de você. Deve haver outra saída.",
  "The pearl of Eden": "A pérola do Éden",
  "The Prince snaps you up, and the pearl cracks between his jaws. He spits you out, coughing. You will not be so lucky again.": "O Príncipe te abocanha, e a pérola racha entre as mandíbulas dele. Ele te cospe, tossindo. Você não terá tanta sorte de novo.",
  "He has smelt you.": "Ele sentiu seu cheiro.", "You climbed out": "Você escapou", "Digested": "Digerido",
  "You squeezed through the crack into the grey light, heavy with fruit, and the Prince's beak closed on nothing.": "Você se espremeu pela fresta até a luz cinzenta, pesado de frutas, e o bico do Príncipe se fechou no vazio.",
  "You squeezed through the crack into the grey light, and the Prince's beak closed on nothing.": "Você se espremeu pela fresta até a luz cinzenta, e o bico do Príncipe se fechou no vazio.",
  "The Prince swallowed you whole. The acid took the fruit, and then the rest. What came out fell into the pit.": "O Príncipe te engoliu inteiro. O ácido levou as frutas, e depois o resto. O que saiu caiu no poço.",
  "to wake in Eden": "para acordar no Éden",
  "You wake beside the shrine. The garden has grown its fruit again, and the thorns have closed over the door.": "Você acorda ao lado do santuário. O jardim deu frutos de novo, e os espinhos cobriram a porta.",
  "It snaps at you, and misses by a finger.": "Ela dá o bote em você, e erra por um dedo.",
  // the reading bird
  "It does not look up. It is reading Plato, the": "Ele nem levanta os olhos. Está lendo Platão,", "Phaedrus": "o Fedro",
  ": \"Let the figure be composite: a pair of winged horses and a charioteer. One of the horses is noble... the other is ignoble.\" It glances at the fruit trees, then at you.":
    ": \"Seja a figura composta: uma parelha de cavalos alados e um cocheiro. Um dos cavalos é nobre... o outro é ignóbil.\" Ele olha para as árvores frutíferas, e depois para você.",
  "It turns a page with its beak. Now it is the": "Ele vira a página com o bico. Agora é", "Bhagavad Gita": "o Bhagavad Gita",
  ": \"To action alone hast thou a right, and never at all to its fruits.\" It clicks its beak, as if that settles the matter of the strawberries.":
    ": \"Tens direito apenas à ação, e jamais aos seus frutos.\" Ele estala o bico, como se isso encerrasse a questão dos morangos.",
  "It sighs and holds the book open for you: tucked between the pages is a little score of music, copied from a backside in hell.":
    "Ele suspira e segura o livro aberto para você: entre as páginas há uma pequena partitura, copiada de um traseiro no inferno.",
  "Plato, the": "Platão,", "Republic": "a República", "The": "O", "Gita": "Gita", "Phaedo": "o Fédon", "Symposium": "o Banquete",
  ": \"Behold! human beings living in an underground den... like ourselves, they see only their own shadows.\" It looks toward the small dark door.":
    ": \"Vê! seres humanos vivendo numa caverna subterrânea... como nós, eles veem apenas as próprias sombras.\" Ele olha para a portinha escura.",
  ": \"Brooding on the objects of the senses, a man develops attachment to them; from attachment springs desire, and from desire, anger.\"":
    ": \"Quem medita nos objetos dos sentidos se apega a eles; do apego nasce o desejo, e do desejo, a ira.\"",
  ": \"the soul is in the very likeness of the divine... and the body is in the very likeness of the human.\" It eyes your belly.":
    ": \"a alma é a própria semelhança do divino... e o corpo, a própria semelhança do humano.\" Ele olha para a sua barriga.",
  ": \"He who is the same in pleasure and pain... he is fit for immortality.\" It turns the page without hurry.":
    ": \"Aquele que é o mesmo no prazer e na dor... está apto à imortalidade.\" Ele vira a página sem pressa.",
  ", on Love: \"always poor, and anything but tender and fair, as the many imagine him.\" It reads on in silence.":
    ", sobre o Amor: \"sempre pobre, e nada delicado nem belo, como muitos o imaginam.\" Ele continua lendo em silêncio.",
  "It clears its throat and sings it for you.": "Ele limpa a garganta e canta para você.",
  "Secret found: the hell score. In hell, press M to hum it once, and the Prince will forget your smell for a while.":
    "Segredo encontrado: a partitura do inferno. No inferno, aperte M para cantarolá-la uma vez, e o Príncipe vai esquecer seu cheiro por um tempo.",
  "Secret found: the hell score. In hell, press Hum to hum it once, and the Prince will forget your smell for a while.":
    "Segredo encontrado: a partitura do inferno. No inferno, toque em Cantarolar uma vez, e o Príncipe vai esquecer seu cheiro por um tempo.",
  "The hell score": "A partitura do inferno", "You have forgotten how the tune goes.": "Você esqueceu como era a melodia.",
  "You hum the tune from the sinner’s backside. The Prince sways along, and forgets what he was smelling.": "Você cantarola a melodia do traseiro do pecador. O Príncipe balança junto, e esquece o que estava farejando.",
  // the water
  "A great clam with a pearl": "Uma grande ostra com uma pérola", "The way back up": "O caminho de volta para cima", "The clam": "A ostra",
  "It is empty now. It closes slowly, as if sulking.": "Está vazia agora. Fecha-se devagar, como se estivesse emburrada.",
  "You take the pearl from the clam. It is cool and heavy in your hand.": "Você tira a pérola da ostra. Ela é fria e pesada na sua mão.",
  "Secret found. If the Prince of Hell swallows you, the pearl will save you once.": "Segredo encontrado. Se o Príncipe do Inferno te engolir, a pérola vai te salvar uma vez.",
  "The shell": "A concha",
  "It glimmers far below, on the bed of the lake. Hold Space to dive down to it.": "Ela cintila lá no fundo do lago. Segure Espaço para mergulhar até ela.",
  "It glimmers far below, on the bed of the lake. hold Dive to dive down to it.": "Ela cintila lá no fundo do lago. Segure Mergulhar para descer até ela.",
  "The drowned grotto": "A gruta submersa",
  "You swim through the shell and come up in a hidden grotto under the lake. Light falls from somewhere far above.": "Você atravessa a concha nadando e sobe numa gruta escondida sob o lago. A luz cai de algum lugar lá no alto.",
  "A glowing shell on the lake bed": "Uma concha brilhante no fundo do lago",
  "Water lilies and lotus": "Ninfeias e lótus", "A turtle": "Uma tartaruga", "A fairy ring of mushrooms": "Um círculo de cogumelos das fadas", "Fly agarics": "Amanitas",
  // the orb, Socotra
  "The orb of the world below": "A esfera do mundo de baixo", "Earth": "Terra",
  "a glimpse of the garden of earthly delights": "um vislumbre do jardim das delícias terrenas",
  "This is just a demo: you can join Earth in the full game.": "Isto é só uma demonstração: você pode entrar na Terra no jogo completo.",
  "the garden of earthly delights, as it is now": "o jardim das delícias terrenas, como está agora",
  "join it": "entrar nela", "step back": "afastar-se", "The orb": "A esfera", "The glass mists over.": "O vidro se embaça.",
  "This is just a demo:": "Isto é só uma demonstração:", "the Garden of Earthly Delights opens in the full game.": "o Jardim das Delícias Terrenas se abre no jogo completo.",
  "The glass grows bright, and the world below pulls you in...": "O vidro se ilumina, e o mundo de baixo te puxa para dentro...",
  "Too far to walk": "Longe demais para ir a pé",
  "Far off on the plateau stand strange umbrella trees. The way is long, and the grass grows tall: a unicorn could carry you there.":
    "Lá longe, no planalto, há estranhas árvores-guarda-chuva. O caminho é longo e o capim é alto: um unicórnio poderia te levar até lá.",
  // the phone
  "Use": "Usar", "Back": "Voltar", "Ride": "Montar", "Pet": "Carinho", "Greet": "Saudar", "Dive": "Mergulhar", "Hum": "Cantarolar",
  "Pay": "Prestar", "respects": "homenagem", "Climb": "Descer", "down": "", "Climb down": "Descer", "Pay respects": "Prestar homenagem",
  "tap to greet": "toque para cumprimentar",
  "Left thumb: walk (push to the edge to run). Drag anywhere to look. Tap someone, or press": "Polegar esquerdo: andar (empurre até a borda para correr). Arraste em qualquer lugar para olhar. Toque em alguém, ou aperte",
  ", to greet them or eat. Pet the unicorn twice and it lets you": ", para cumprimentar ou comer. Faça carinho duas vezes no unicórnio e ele deixa você",
  "Please turn your phone sideways": "Por favor, vire o celular de lado",
  "Eden is played with the phone held sideways, either way round. If it stays upright, check that the phone's rotation lock is off.":
    "O Éden se joga com o celular deitado, para qualquer lado. Se a tela continuar em pé, veja se a rotação automática está ativada."
};
// what follows "E to", "hold E to" and the like
const DO = {"greet": "cumprimentar", "pet": "fazer carinho", "ride": "montar", "climb down": "descer", "pay respects": "prestar homenagem",
  "look inside": "olhar lá dentro", "go down": "descer", "give back a fruit": "devolver uma fruta", "pry it open": "forçar a abertura",
  "look at its book": "olhar o livro dele", "take it": "pegá-la", "look into it": "olhar dentro dela",
  "pick an apple": "colher uma maçã", "pick cherries": "colher cerejas", "pick a strawberry": "colher um morango",
  "pick blackberries": "colher amoras", "break open a watermelon": "abrir uma melancia"};
const act = (pre, what) => DO[what] != null ? pre + DO[what] : null;
const RX = [
  [/^(E|F|R) to (.+)$/, (m, k, w) => act(k + ' para ', w)], [/^hold E to (.+)$/, (m, w) => act('segure E para ', w)],
  [/^Use to (.+)$/, (m, w) => act('Usar para ', w)], [/^hold Use to (.+)$/, (m, w) => act('segure Usar para ', w)],
  [/^(\d+) more to tear the thorns$/, (m, n) => 'faltam ' + n + ' para rasgar os espinhos'],
  [/^Strength (\d+)$/, (m, n) => 'Força ' + n], [/^speed (\d+)%$/, (m, n) => 'velocidade ' + n + '%'],
  [/^Gluttony (\d+)$/, (m, n) => 'Gula ' + n], [/^fruit eaten (\d+)$/, (m, n) => 'frutas comidas ' + n],
  [/^times eaten by the Prince (\d+)$/, (m, n) => 'vezes devorado pelo Príncipe ' + n], [/^(\d+)s in hell$/, (m, n) => n + 's no inferno'],
  [/^Respects paid: (\d+)$/, (m, n) => 'Homenagens prestadas: ' + n], [/^Eat (\d+) more fruit\.$/, (m, n) => 'Coma mais ' + n + (n === '1' ? ' fruta.' : ' frutas.')],
  [/^Prying the crack open… (\d+)%$/, (m, n) => 'Forçando a fresta… ' + n + '%']];

function whole(s) {
  if (PT[s] != null) return PT[s];
  for (const [re, f] of RX) { const m = s.match(re); if (m) { const r = f(...m); if (r != null) return r; } }
  return null;
}
function tr(v) {
  if (window.MOBILE && MOBILE.words) v = MOBILE.words(v);        // a phone names its buttons, not keys
  const m = v.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2].replace(/\s+/g, ' ');
  if (!core || !/[A-Za-z]/.test(core)) return v;
  let out = whole(core);
  if (out == null && core.includes('·')) {                        // a label: "name · E to greet · F to pay respects"
    const parts = m[2].split(/(\s*·\s*)/); let any = false;
    for (let i = 0; i < parts.length; i += 2) { const p = parts[i].trim(); if (!p) continue; const t = whole(p.replace(/\s+/g, ' ')); if (t != null) { parts[i] = t; any = true; } }
    if (any) out = parts.join('');
  }
  return out == null ? v : m[1] + out + m[3];
}
const SKIP = {SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1};
function node(n) {
  if (lang !== 'pt' || !n.parentNode || SKIP[n.parentNode.nodeName]) return;
  const v = n.nodeValue; if (n.__pt === v) return;
  const t = tr(v);
  n.__en = v; n.__pt = t; if (t !== v) n.nodeValue = t;
}
function walk(root, f) {
  if (root.nodeType === 3) return f(root);
  if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) f(n);
}
new MutationObserver(list => {
  if (lang !== 'pt') return;
  for (const r of list) { if (r.type === 'characterData') node(r.target); else for (const a of r.addedNodes) walk(a, node); }
}).observe(document.documentElement, {childList: true, characterData: true, subtree: true});

const TITLE = document.title;
function apply() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.title = lang === 'pt' ? (PT[TITLE] || TITLE) : TITLE;
  if (!document.body) return;
  walk(document.body, lang === 'pt' ? node : n => { if (n.__en != null && n.nodeValue === n.__pt) { n.nodeValue = n.__en; } n.__pt = n.__en = undefined; });
  if (btn) btn.innerHTML = '<b' + (lang === 'pt' ? ' class="on"' : '') + '>PT</b><span>·</span><b' + (lang === 'en' ? ' class="on"' : '') + '>EN</b>';
}
let btn = null;
function makeButton() {
  const st = document.createElement('style');
  st.textContent = `#lang{position:fixed;left:112px;top:19px;z-index:55;padding:4px 10px;border:1px solid #f4ead6aa;border-radius:14px;background:#2b1216a6;color:#f4ead6;
    font:600 13px Grenze,Georgia,serif;cursor:pointer;letter-spacing:.04em}#lang b{opacity:.55;font-weight:600}#lang b.on{opacity:1}#lang span{margin:0 5px;opacity:.6}
    html.touch #lang{left:calc(78px + env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top))}`;
  document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'lang'; btn.title = 'Português / English';
  btn.addEventListener('pointerdown', e => e.stopPropagation());
  btn.addEventListener('click', e => { e.stopPropagation(); LANG.set(lang === 'pt' ? 'en' : 'pt'); btn.blur(); });
  document.body.appendChild(btn);
}
window.LANG = {get: () => lang, tr, set(l) { lang = l === 'pt' ? 'pt' : 'en'; try { localStorage.setItem(KEY, lang); } catch (e) {} apply(); }};
document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
if (lang === 'pt') document.title = PT[TITLE] || TITLE;
addEventListener('DOMContentLoaded', () => { makeButton(); apply(); });
})();

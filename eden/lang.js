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
  "before God to pay respects.": "diante de Deus para prestar homenagem.", "hides this.": "esconde isto.", "Sound credits": "Créditos dos sons",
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
  "The swan": "O cisne", "The duck": "O pato", "The bear": "O urso", "The lion": "O leão", "The lion's deer": "O cervo do leão",
  "The lion bends his great head into your hand. Nobody has told him yet what teeth are for.": "O leão inclina a grande cabeça na sua mão. Ninguém ainda lhe contou para que servem os dentes.",
  "He rolls over like a kitten. The deer waits, stamping: it knows whose turn it is to be chased.": "Ele rola como um gatinho. O cervo espera, batendo a pata: sabe de quem é a vez de ser perseguido.",
  "In this garden the lion hunts only so that he may be caught.": "Neste jardim o leão só caça para ser apanhado.",
  "The boar": "O javali", "The porcupine": "O porco-espinho", "The cat with its mouse": "O gato com seu rato", "The rabbit": "O coelho",
  "The blackbird": "O melro", "The frog": "O sapo", "The hooded crow": "A gralha-cinzenta", "The crested bird": "O pássaro de crista",
  "The peacock-tailed crane": "O grou de cauda de pavão", "The curl-tailed pheasant": "O faisão de cauda enrolada",
  "The curl-tailed bird": "O pássaro de cauda enrolada", "The spiny bird": "O pássaro espinhoso", "The bird with the frog": "O pássaro com o sapo",
  "The kingfisher": "O martim-pescador", "The magpie": "A pega", "The red-tailed bird": "O pássaro de cauda vermelha",
  "The reading bird": "O pássaro leitor", "The blue bird": "O pássaro azul", "The monkey on the elephant": "O macaco no elefante",
  "The piglets": "Os leitões", "The long-eared hound": "O cão de orelhas compridas", "The walking lizard": "O lagarto que anda",
  "It gets up on two legs, looks you over, and decides that walking like you is not worth the trouble.": "Ele se ergue em duas pernas, examina você e decide que andar assim não vale o esforço.",
  "Low on four legs it is a lizard. On two, for a moment, it might be anybody.": "Rente ao chão, em quatro patas, é um lagarto. Em duas, por um momento, poderia ser qualquer um.",
  "The grey beast at the pool": "A fera cinzenta do lago", "The winged fish": "O peixe alado", "The three-headed bird": "O pássaro de três cabeças",
  "The mangrove": "O mangue",
  "The old alligator": "O velho jacaré",
  "An alligator": "Um jacaré",
  "A young alligator": "Um filhote de jacaré",
  "The tiger": "O tigre",
  "The tigress": "A tigresa",
  "A tiger cub": "Um filhote de tigre",
  "It has not moved for so long that a dragonfly has settled between its eyes.": "Está parado há tanto tempo que uma libélula pousou entre os seus olhos.",
  "It opens its jaws to cool itself, and leaves them open. In this garden nobody has told it what else they are for.": "Abre a boca para se refrescar, e a deixa aberta. Neste jardim ninguém lhe contou para que mais ela serve.",
  "It was here before the garden, and is waiting politely for the garden to be over.": "Estava aqui antes do jardim, e espera educadamente que o jardim acabe.",
  "Only the eyes stand out of the water. They have been watching you since the first plank.": "Só os olhos saem da água. Eles observam você desde a primeira tábua.",
  "As long as your arm, and already perfectly sure of itself.": "Do tamanho do seu braço, e já perfeitamente seguro de si.",
  "He looks at you for a long time, and decides you are part of the garden.": "Ele olha para você por muito tempo, e decide que você faz parte do jardim.",
  "Every stripe is a brushstroke. No two tigers were ever painted alike.": "Cada listra é uma pincelada. Nunca se pintaram dois tigres iguais.",
  "He goes into the water because he likes it. Nobody told him cats do not.": "Ele entra na água porque gosta. Ninguém lhe contou que gatos não gostam.",
  "She lets you come this close, and no closer to the cubs.": "Ela deixa você chegar até aqui, e nem um passo mais perto dos filhotes.",
  "She blows softly through her nose. Between tigers, that means: friend.": "Ela sopra de leve pelo nariz. Entre tigres, isso quer dizer: amigo.",
  "It attacks your shoelace. You have no shoes, but that does not stop it.": "Ele ataca o cadarço do seu sapato. Você está sem sapatos, mas isso não o impede.",
  "It would like to roar. It says: mew.": "Ele queria rugir. Diz: miau.",
  "You": "Você",
  "Your questions": "Suas perguntas",
  "Talk to God": "Fale com Deus",
  "Talk to the serpent": "Fale com a serpente",
  "Find the white rabbit, under the dragon tree": "Encontre o coelho branco, debaixo do dragoeiro",
  "Follow the white rabbit": "Siga o coelho branco",
  "Stay with the cows, and wait": "Fique com as vacas, e espere",
  "Taste what has grown there": "Prove o que cresceu ali",
  "The white rabbit": "O coelho branco",
  "Listen": "Ouvir",
  "tap to listen": "toque para ouvir",
  "Where is this? Who made it? I have so many questions. He may know. I should talk to God.": "Onde estou? Quem fez tudo isto? Tenho tantas perguntas. Talvez ele saiba. Eu devia falar com Deus.",
  "Who are you? Who am I? Who made this garden, and what is outside it?": "Quem é você? Quem sou eu? Quem fez este jardim, e o que há fora dele?",
  "So many questions, and the morning is still young.": "Tantas perguntas, e a manhã mal começou.",
  "Will you answer them?": "Você vai respondê-las?",
  "The answers will come. But not from me, and not while you stand still.": "As respostas virão. Mas não de mim, e não enquanto você ficar parado.",
  "Go and talk to the serpent. It lives by the tall rock with the palm, across the stream. Do not be afraid of it. I am the one who sends you.": "Vá falar com a serpente. Ela vive junto à rocha alta com a palmeira, do outro lado do riacho. Não tenha medo dela. Sou eu quem envia você.",
  "So he sent you. He always sends me the ones who ask.": "Então ele mandou você. Ele sempre me manda os que perguntam.",
  "Then listen. A question is a door. An answer is only a wall with a door painted on it.": "Então ouça. Uma pergunta é uma porta. Uma resposta é só uma parede com uma porta pintada.",
  "I have shed my skin many times, and each time I believed that the last one was me. Perhaps a garden can do the same.": "Já troquei de pele muitas vezes, e a cada vez acreditei que a última era eu. Talvez um jardim possa fazer o mesmo.",
  "Do not look for what is hidden. Look for what is repeated.": "Não procure o que está escondido. Procure o que se repete.",
  "Follow the white rabbit.": "Siga o coelho branco.",
  "Where do I find it?": "Onde eu o encontro?",
  "Under the dragon tree, on the other side of God, where the branches look like a hundred of my sisters. When it runs, run after it.": "Debaixo do dragoeiro, do outro lado de Deus, onde os galhos parecem cem das minhas irmãs. Quando ele correr, corra atrás dele.",
  "Ask him first. He likes to be asked first.": "Pergunte a ele primeiro. Ele gosta de ser o primeiro a ser perguntado.",
  "The white rabbit. Under the dragon tree. It will not wait for ever.": "O coelho branco. Debaixo do dragoeiro. Ele não vai esperar para sempre.",
  "You are nearly awake.": "Você está quase acordando.",
  "It stops, sits up, and looks back for you.": "Ele para, ergue-se e olha para trás, à sua procura.",
  "It sits down in the grass, looks at the cows, and then looks at you. This is the place. Wait.": "Ele se senta na grama, olha para as vacas, e depois olha para você. É aqui. Espere.",
  "It looks past you, as if it were waiting for someone who has already talked to the serpent.": "Ele olha através de você, como se esperasse alguém que já falou com a serpente.",
  "Its nose twitches. It is in a hurry.": "O focinho dele treme. Ele está com pressa.",
  "It does not want to be stroked. It wants you to look at the cows.": "Ele não quer carinho. Quer que você olhe para as vacas.",
  "It looks at you, looks towards the meadow, and runs.": "Ele olha para você, olha para o campo, e corre.",
  "Something is coming up out of what the cow has left. It has eyes. The rabbit nods.": "Algo está brotando do que a vaca deixou. Tem olhos. O coelho acena com a cabeça.",
  "He said that the answers would come. He did not say that they would be bigger questions.": "Ele disse que as respostas viriam. Não disse que seriam perguntas maiores.",
  "Sweet, and still warm from the sun.": "Doce, e ainda morna do sol.",
  "It tastes the way its colour looks.": "Tem o gosto que a cor promete.",
  "Juice runs down your chin. No one minds.": "O suco escorre pelo queixo. Ninguém se importa.",
  "It tastes like something you once knew the name of.": "Tem gosto de algo cujo nome você já soube.",
  "By tomorrow it will have grown back.": "Amanhã já terá crescido de novo.",
  "You wake in the grass. The garden has grown its fruit again.": "Você acorda na grama. O jardim deu frutos de novo.",
  "by a fruit tree or plant to eat its fruit.": "perto de uma árvore ou planta para comer seu fruto.",
  "by a fruit tree or plant to eat its fruit. In the ponds you can swim: hold": "perto de uma árvore ou planta para comer seu fruto. Nos lagos dá para nadar: segure",
  "The salamander": "A salamandra", "The resting ibex": "O íbex descansando", "A unicorn drinking": "Um unicórnio bebendo", "A horse drinking": "Um cavalo bebendo", "The capybaras": "As capivaras", "A capybara": "Uma capivara",
  "The crowned toad": "O sapo coroado", "The moth-winged serpent": "A serpente de asas de mariposa", "A cat with many eyes": "Um gato de muitos olhos",
  "The stag with root antlers": "O cervo de chifres de raiz", "The double tree": "A árvore dupla",
  "The hand that holds a tree": "A mão que segura uma árvore",
  "A flower with an eye": "Uma flor com um olho",
  "Call the whale": "Chamar a baleia",
  "A foal": "Um potro",
  "A wild horse": "Um cavalo selvagem",
  "A white unicorn": "Um unicórnio branco",
  "A horse": "Um cavalo",
  "It lowers its head and breathes on your hand.": "Ele abaixa a cabeça e respira na sua mão.",
  "It leans its warm neck against you.": "Ele encosta o pescoço quente em você.",
  "It swishes its tail and stays where it is.": "Ele balança a cauda e fica onde está.",
  "It lets you touch its neck, and trembles.": "Ele deixa você tocar seu pescoço, e treme.",
  "It smells your hand for a long time. It is making up its mind.": "Ele cheira sua mão por muito tempo. Está se decidindo.",
  "It is still too small to carry anyone. It chews on your sleeve instead.": "Ainda é pequeno demais para carregar alguém. Em vez disso, mastiga a sua manga.",
  "It turns its side to you and stands still. Press R to climb on.": "Ele vira o lado para você e fica parado. Aperte R para montar.",
  "It turns its side to you and stands still. Tap Ride to climb on.": "Ele vira o lado para você e fica parado. Toque em Montar para subir.",
  "You climb onto its back. W to go, A and D to turn, Shift to gallop, R to climb down.": "Você monta nele. W para ir, A e D para virar, Shift para galopar, R para descer.",
  "You climb onto its back. Push the thumbstick to go and turn, to its edge to gallop; Climb down to get off.": "Você monta nele. Empurre o direcional para ir e virar, até a borda para galopar; Descer para sair.",
  "It shakes its mane, and stays about here in case you want it again.": "Ele sacode a crina e fica por aqui, caso você o queira de novo.",
  "The ibex": "O íbex",
  "The roots in his antlers are still looking for earth. When he sleeps, they find it.": "As raízes nos seus chifres ainda procuram a terra. Quando ele dorme, elas a encontram.",
  "It has climbed everything there is to climb here, and is wondering about you.": "Já escalou tudo o que havia para escalar aqui, e agora está pensando em você.",
  "The whale": "A baleia",
  "A deer of the araucarias": "Um cervo das araucárias",
  "The blue jay of the pines": "A gralha-azul",
  "The wild horses": "Os cavalos selvagens",
  "The old lizard of Socotra": "O velho lagarto de Socotra",
  "The goats of Socotra": "As cabras de Socotra",
  "A deer among the dragon trees": "Um cervo entre os dragoeiros",
  "Something as long as a house turns over in the blue, and looks up at you with an eye the size of an apple.": "Algo comprido como uma casa se vira no azul, e olha para você com um olho do tamanho de uma maçã.",
  "She sings, and you feel it in your ribs before you hear it. The song is older than the garden.": "Ela canta, e você sente nas costelas antes de ouvir. O canto é mais velho que o jardim.",
  "You call, and the whole sea seems to take a breath.": "Você chama, e o mar inteiro parece tomar fôlego.",
  "Nobody has ever ridden this one. It looks at you as if you might be the wind.": "Ninguém jamais montou neste. Ele olha para você como se você fosse o vento.",
  "It has stood under these trees since before they bled.": "Ele vive sob estas árvores desde antes de elas sangrarem.",
  "It lets you come this close, and no closer.": "Ele deixa você chegar até aqui, e nem um passo a mais.",
  "It goes on grazing. You are part of the garden, like the grass.": "Ele continua pastando. Você faz parte do jardim, como a grama.",
  "The elephant calf": "O filhote de elefante",
  "The bear cub": "O filhote de urso",
  "She lifts her trunk, considers you, and gives you a rainbow.": "Ela levanta a tromba, avalia você, e lhe dá um arco-íris.",
  "She smells you slowly from head to foot, and will know you again in sixty years.": "Ela cheira você devagar, da cabeça aos pés, e vai reconhecê-lo daqui a sessenta anos.",
  "He tries to trumpet like his mother. It comes out as a squeak, and he looks round to see who did it.": "Ele tenta barrir como a mãe. Sai um guincho, e ele olha em volta para ver quem foi.",
  "She stands up to see you better. Then she sees you, and sits down again: only a person.": "Ela se levanta para ver você melhor. Então vê, e se abaixa de novo: é só uma pessoa.",
  "The cub falls over on purpose, and waits for you to laugh.": "O filhote cai de propósito, e espera você rir.",
  "The boar has dug up half of paradise looking for one mushroom. He is perfectly happy.": "O javali já escavou metade do paraíso atrás de um cogumelo. Está perfeitamente feliz.",
  "A hidden bat": "Um morcego escondido",
  "A bat you found": "Um morcego que você achou",
  "A hidden toad": "Um sapo escondido",
  "A toad you found": "Um sapo que você achou",
  "The watch": "A vigília",
  "The path": "O caminho",
  "The tree that hangs": "A árvore pendurada",
  "The chair that hangs": "A cadeira pendurada",
  "It opens one eye, upside down, and closes it again.": "Ele abre um olho, de cabeça para baixo, e o fecha de novo.",
  "Its throat swells and sinks. It has nothing to add.": "A garganta dele incha e murcha. Ele não tem nada a acrescentar.",
  "You looked away for a moment. It went somewhere else before.": "Você desviou o olhar por um momento. Antes ele ia para outro lugar.",
  "It ends in the grass. When you turn round, there was never a path behind you.": "Ele termina na grama. Quando você se vira, nunca houve caminho atrás de você.",
  "High above, a white egg on two flowering trunks hangs by its boats from nothing. Somewhere else it stands the right way up, and it is hollow, and there is a tavern in it.": "Lá no alto, um ovo branco sobre dois troncos floridos pende do nada pelos seus barcos. Em outro lugar ele está de pé, é oco, e há uma taverna dentro dele.",
  "A tall chair with its legs in the air, and nobody in it. Light drips from the pot. In another place someone sits there, and eats.": "Uma cadeira alta com as pernas para o ar, e ninguém nela. Luz pinga do caldeirão. Em outro lugar alguém se senta ali, e come.",
  "The petals part, and there is an eye. It does not blink until you do.": "As pétalas se abrem, e há um olho. Ele não pisca enquanto você não piscar.",
  "It was a bud all day. It was only waiting until it could see you without being seen.": "Foi um botão o dia inteiro. Só esperava a hora de ver você sem ser visto.",
  "You lean closer. In its pupil there is a small garden, and someone leaning closer.": "Você chega mais perto. Na pupila há um pequeno jardim, e alguém chegando mais perto.",
  "The hand that shaped Adam from the earth, perhaps. Or one that is still trying to climb out of it.": "A mão que moldou Adão do barro, talvez. Ou uma que ainda tenta sair dele.",
  "The tree has never dropped a leaf, only petals. The hand has never closed.": "A árvore nunca deixou cair uma folha, só pétalas. A mão nunca se fechou.",
  "Put your ear to the stone. Something inside is counting, very slowly, on five fingers.": "Encoste o ouvido na pedra. Algo lá dentro conta, bem devagar, em cinco dedos.",
  "It wears its crown as if it had always been king of the pond, and only waited for the light to go.": "Usa a coroa como se sempre tivesse sido rei do lago, e só esperasse a luz ir embora.",
  "A serpent on soft grey moth wings, dusting the air. It smells of the fruit you ate.": "Uma serpente em macias asas cinzentas de mariposa, empoeirando o ar. Tem cheiro da fruta que você comeu.",
  "Behind the thorns, a black cat. You count its eyes, and every time you count again there are more.": "Atrás dos espinhos, um gato preto. Você conta os olhos dele, e a cada vez que conta de novo há mais.",
  "Its antlers are roots, still wet with earth, still growing. Where it steps, the grass leans away.": "Seus chifres são raízes, ainda úmidas de terra, ainda crescendo. Onde ele pisa, a grama se afasta.",
  "Two trees grown round each other, bark into bark: one fruits for life, the other for knowing. By day you could not see them as one.": "Duas árvores crescidas uma em volta da outra, casca na casca: uma dá frutos para a vida, a outra para o saber. De dia você não as via como uma só.",
  "A perfect fruit": "Uma fruta perfeita", "Eve?": "Eva?", "Adam?": "Adão?", "A voice?": "Uma voz?", "The serpent?": "A serpente?",
  "You bite, and it is black and soft and crawling inside. It was never there to eat.": "Você morde, e ela é preta e mole e rasteja por dentro. Nunca esteve ali para ser comida.",
  "Over here. Come and look.": "Aqui. Venha ver.", "Did you hear that?": "Você ouviu isso?", "Just one more.": "Só mais uma.", "He is not watching now.": "Ele não está olhando agora.",
  "Behind you.": "Atrás de você.", "Sweeter, isn't it, now that you know.": "Mais doce, não é, agora que você sabe.",
  "A hidden owl": "Uma coruja escondida", "An owl you found": "Uma coruja que você achou", "The parliament of owls": "O parlamento das corujas", "The gates of Eden": "Os portões do Éden",
  "It blinks at you, slowly. You have met before.": "Ela pisca para você, devagar. Vocês já se conheceram.",
  "Six. Can you not see the garden going dark around you? I made it for you, not for your hunger. Stop now.": "Seis. Não vê o jardim escurecendo ao seu redor? Eu o fiz para você, não para a sua fome. Pare agora.",
  "Seven. One more and you will not stay here. Look at me. One more.": "Sete. Mais uma e você não fica aqui. Olhe para mim. Mais uma.",
  "Eight. Go. Out of my garden.": "Oito. Vá. Fora do meu jardim.",
  "The light goes out. Behind you the gates of Eden close, and there is no handle on this side.": "A luz se apaga. Atrás de você os portões do Éden se fecham, e não há maçaneta deste lado.",
  "You were thrown out of paradise, heavy with everything you ate. The Prince has smelled you already. Find the crack of daylight.": "Você foi expulso do paraíso, pesado de tudo o que comeu. O Príncipe já sentiu o seu cheiro. Encontre a fresta de luz do dia.",
  "Seven owls, and every one of them has seen everything that happened in this garden. Now they turn their heads together, all at once, towards the fountain, and the great owl in its eye looks back at you.": "Sete corujas, e cada uma viu tudo o que aconteceu neste jardim. Agora viram a cabeça juntas, todas ao mesmo tempo, para a fonte, e a grande coruja no olho dela olha de volta para você.",
  "Secret ending found.": "Final secreto encontrado.",
  "The Ascent": "A Ascensão", "The top of the Ascent": "O alto da Ascensão", "A choir": "Um coro", "The watchers": "Os vigias", "The mirror pool": "O lago espelho",
  "A cracked orb": "Um orbe rachado", "Two great ears": "Duas grandes orelhas", "The feast": "O banquete", "A pomegranate pavilion": "Um pavilhão de romã",
  "A bird with a golden key": "Um pássaro com uma chave de ouro", "…": "…",
  "A shaft of pale gold light stands on the alabaster. Step into it, or climb the floating steps with the ones who climb them. Nothing here can hurt you.": "Um feixe de luz dourada pálida se ergue sobre o alabastro. Entre nele, ou suba os degraus flutuantes com os que os sobem. Nada aqui pode ferir você.",
  "They stand in rows, wings folded, singing without a sound. All of them face the garden, with their backs to the light.": "Estão em fileiras, asas fechadas, cantando sem som. Todos olham para o jardim, de costas para a luz.",
  "The light takes your weight. You rise without wanting to, and without any fear.": "A luz toma o seu peso. Você sobe sem querer, e sem medo algum.",
  "The whole garden lies below you like a painting. Above, the tunnel of light goes on, further than anyone can follow. Far off, past the mountains, gates rise into the sky.": "O jardim inteiro está abaixo de você como uma pintura. Acima, o túnel de luz continua, mais longe do que alguém pode seguir. Ao longe, além das montanhas, portões sobem pelo céu.",
  "They do not move, or eat, or sing. They only turn their heads to keep you in sight. They seem to mean no harm.": "Eles não se mexem, nem comem, nem cantam. Só viram a cabeça para manter você à vista. Parecem não querer mal.",
  "Perfectly still, perfectly clear. In it the sky is a little brighter than the sky above, and you are not quite where you stand.": "Perfeitamente parado, perfeitamente claro. Nele o céu é um pouco mais claro que o céu de cima, e você não está bem onde está.",
  "A glass orb, cracked from the top, light leaking from the crack. Something got out of it. Or something is getting in.": "Um orbe de vidro, rachado no alto, com luz vazando pela fenda. Algo saiu dele. Ou algo está entrando.",
  "Two ears as tall as you, and between them a white lily. You have seen these ears before, somewhere darker, and there they held a knife.": "Duas orelhas da sua altura, e entre elas um lírio branco. Você já viu essas orelhas antes, num lugar mais escuro, e lá elas seguravam uma faca.",
  "A pomegranate split open and big enough to stand in. The seeds glisten overhead like a red ceiling.": "Uma romã partida, grande o bastante para ficar dentro. As sementes brilham no alto como um teto vermelho.",
  "You cannot fit another bite, and still the table is full.": "Não cabe mais nenhuma mordida, e a mesa continua cheia.",
  "It holds a small golden key in its beak and lets you come quite close. Then it looks past you, towards the mountains, and does not give it up.": "Ele segura uma pequena chave de ouro no bico e deixa você chegar bem perto. Depois olha além de você, para as montanhas, e não a entrega.",
  "Did it just grow? Look away, and it is only what it was.": "Isso acabou de crescer? Desvie o olhar, e é só o que era.",
  "You eat. Where you took, the dish is full again, and fuller.": "Você come. Onde você tirou, o prato está cheio de novo, e mais cheio.",
  "Sweet, and sweeter. The fruit on the table is bigger than it was.": "Doce, e mais doce. As frutas na mesa estão maiores do que eram.",
  "No one is watching. No one needs to.": "Ninguém está olhando. Ninguém precisa.",
  "The table never empties. That should frighten you more than it does.": "A mesa nunca se esvazia. Isso deveria assustar você mais do que assusta.",
  "The hidden sanctuary": "O santuário oculto", "The sanctuary": "O santuário", "A door of light": "Uma porta de luz", "A door of light in the rock": "Uma porta de luz na rocha",
  "The way back to the hollow": "O caminho de volta à cavidade", "Circles in the floor": "Círculos no chão", "Letters round the floor": "Letras ao redor do chão",
  "The Flower of Life": "A Flor da Vida", "Metatron's Cube": "O Cubo de Metatron", "The Sri Yantra": "O Sri Yantra", "The two fishes": "Os dois peixes", "The seal of two triangles": "O selo dos dois triângulos",
  "A carved sound": "Um som esculpido", "A tree of ten lights": "Uma árvore de dez luzes", "The wheel of eight spokes": "A roda de oito raios", "The mended eye": "O olho restaurado",
  "The squared circle": "O círculo quadrado", "The athanor": "O atanor", "The alembic": "O alambique", "The serpent eating its tail": "A serpente que come a própria cauda",
  "The golden spiral": "A espiral áurea", "A sealed book": "Um livro selado", "The seven metals": "Os sete metais",
  "Circles within circles, each one touching six others. The same pattern is cut into the pink stone of the fountain, if you know where to look.": "Círculos dentro de círculos, cada um tocando outros seis. O mesmo desenho está talhado na pedra rosa da fonte, para quem sabe onde olhar.",
  "Thirteen circles, and every line between them drawn. Look long enough and all five solids are hiding in it.": "Treze círculos, e todas as linhas entre eles traçadas. Olhe por tempo suficiente e os cinco sólidos estão escondidos ali.",
  "Nine triangles locked together: four point up, five point down. At the very centre, one dot. Everything else comes out of it.": "Nove triângulos entrelaçados: quatro apontam para cima, cinco para baixo. No centro, um único ponto. Todo o resto sai dele.",
  "In the light, a drop of dark. In the dark, a drop of light. Like the two trees in the garden, which were never meant to be apart.": "Na luz, uma gota de escuridão. Na escuridão, uma gota de luz. Como as duas árvores do jardim, que nunca deveriam estar separadas.",
  "One triangle rising, one falling, through each other. As above, so below.": "Um triângulo subindo, outro descendo, um através do outro. Assim em cima como embaixo.",
  "A sound, cut into stone. Some say the world was spoken before it was made, and is still being spoken.": "Um som, gravado na pedra. Dizem que o mundo foi falado antes de ser feito, e ainda está sendo falado.",
  "Ten lights on a tree, twenty-two paths between them. A tree of life, and not the one that grows by the fountain.": "Dez luzes numa árvore, vinte e dois caminhos entre elas. Uma árvore da vida, e não a que cresce junto à fonte.",
  "A wheel that turns without going anywhere. Round and round, until someone steps off.": "Uma roda que gira sem ir a lugar nenhum. Volta e volta, até alguém descer dela.",
  "An eye torn out and made whole again. The owl in the fountain stares like this.": "Um olho arrancado e refeito inteiro. A coruja da fonte encara assim.",
  "A man and a woman inside a circle, inside a triangle, inside a square, inside a circle. Two made into one. The Creator made them two.": "Um homem e uma mulher dentro de um círculo, dentro de um triângulo, dentro de um quadrado, dentro de um círculo. Dois feitos um. O Criador os fez dois.",
  "A furnace, still warm. Who keeps it burning, here where no one ever comes?": "Uma fornalha, ainda quente. Quem a mantém acesa, aqui onde ninguém vem?",
  "Something is distilling in the glass, drop by drop: first black, then white, then red, then gold.": "Algo destila no vidro, gota a gota: primeiro preto, depois branco, depois vermelho, depois ouro.",
  "A serpent biting its own tail. The one in the tree by the fountain is only half of this story.": "Uma serpente mordendo a própria cauda. A da árvore junto à fonte é só metade desta história.",
  "A curve that grows and keeps its shape: each turn the last one, larger by the golden ratio. The fountain's spires turn the same way.": "Uma curva que cresce e mantém a forma: cada volta é a anterior, maior pela razão áurea. As torres da fonte giram do mesmo jeito.",
  "Closed, and sealed in red wax with a sign you do not know. The Creator's own hand. Not for Adam and Eve. Not yet.": "Fechado, e selado com cera vermelha e um sinal que você não conhece. A mão do próprio Criador. Não é para Adão e Eva. Ainda não.",
  "Seven metals for the seven wanderers of the sky. Lead at the bottom, gold at the top, and the work is to climb from one to the other.": "Sete metais para os sete errantes do céu. Chumbo embaixo, ouro em cima, e a obra é subir de um ao outro.",
  "VISITA INTERIORA TERRAE RECTIFICANDO INVENIES OCCULTUM LAPIDEM. Visit the inside of the earth; by setting it right you will find the hidden stone. You came in through a mountain.": "VISITA INTERIORA TERRAE RECTIFICANDO INVENIES OCCULTUM LAPIDEM. Visite o interior da terra; retificando, encontrará a pedra oculta. Você entrou por uma montanha.",
  "You have looked at everything here. Now you know what Adam and Eve do not. Knowing cannot be undone.": "Você olhou tudo aqui. Agora sabe o que Adão e Eva não sabem. Saber não se desfaz.",
  "A round room under a dome of stars, older than the garden. Everything here was kept from Adam and Eve.": "Uma sala redonda sob uma cúpula de estrelas, mais antiga que o jardim. Tudo aqui foi escondido de Adão e Eva.",
  "Climb down first: the arch is too low for a rider.": "Desça primeiro: o arco é baixo demais para quem está montado.",
  "You set the seven crystals in the arch. They sing, one after another, and the veil thins to nothing.": "Você coloca os sete cristais no arco. Eles cantam, um após o outro, e o véu se desfaz.",
  "The crystal mountains": "As montanhas de cristal", "Crystals growing from the rock": "Cristais brotando da rocha", "The dark hollow": "A cavidade escura",
  "A great crystal": "Um grande cristal", "The araucaria highland": "O planalto das araucárias", "Pinhões under the araucaria": "Pinhões sob a araucária",
  "Pinhões": "Pinhões", "A cone falls": "Cai uma pinha",
  "Behind the peaks the sun never reaches. The crystals give their own light here.": "Atrás dos picos o sol nunca chega. Aqui os cristais dão sua própria luz.",
  "Seven lights, humming together. Somewhere in this garden a door has been waiting for them.": "Sete luzes, vibrando juntas. Em algum lugar deste jardim uma porta esperava por elas.",
  "Only husks are left here. The tree will drop more.": "Aqui só restaram cascas. A árvore vai derrubar mais.",
  "You peel a pinhão and eat it: mild and sweet, like a chestnut. The tree lets them fall for whoever passes; this is no sin.": "Você descasca um pinhão e come: suave e doce, como castanha. A árvore os deixa cair para quem passa; isto não é pecado.",
  "You eat the last of them. More will fall.": "Você come os últimos. Outros vão cair.",
  "A ripe cone drops from the crown and bursts in the grass: pinhões everywhere.": "Uma pinha madura cai da copa e se abre na grama: pinhões por toda parte.",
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
  "The French garden": "O jardim francês", "A basket of saplings": "Um cesto de mudas", "take some": "pegar algumas", "Bare earth": "Terra nua", "plant a sapling": "plantar uma muda",
  "The saplings": "As mudas", "A sapling": "Uma muda",
  "Your arms are full. Plant the ones you carry first, out in the meadow.": "Seus braços estão cheios. Plante primeiro as que você carrega, lá no prado.",
  "You take three saplings from the basket. Plant them in the open meadow: walk out and press E where you want a tree.": "Você pega três mudas do cesto. Plante-as no prado aberto: vá até lá e aperte E onde quiser uma árvore.",
  "You take three saplings from the basket. Plant them in the open meadow: walk out and press Use where you want a tree.": "Você pega três mudas do cesto. Plante-as no prado aberto: vá até lá e toque em Usar onde quiser uma árvore.",
  "The last one is planted. More wait in the basket by the garden gate.": "A última está plantada. Há mais no cesto junto ao portão do jardim.",
  // the orb, Socotra
  "The orb of the world below": "A esfera do mundo de baixo", "Earth": "Terra",
  "a glimpse of the garden of earthly delights": "um vislumbre do jardim das delícias terrenas",
  "This is just a demo: you can join Earth in the full game.": "Isto é só uma demonstração: você pode entrar na Terra no jogo completo.",
  "the garden of earthly delights, as it is now": "o jardim das delícias terrenas, como está agora",
  "join it": "entrar nela", "step back": "afastar-se", "The orb": "A esfera", "The glass mists over.": "O vidro se embaça.",
  "This is just a demo:": "Isto é só uma demonstração:", "the Garden of Earthly Delights opens in the full game.": "o Jardim das Delícias Terrenas se abre no jogo completo.",
  "The glass grows bright, and the world below pulls you in...": "O vidro se ilumina, e o mundo de baixo te puxa para dentro...",
  "Too far to walk": "Longe demais para ir a pé",
  "Far off on the plateau stand strange umbrella trees. The way is long, and the grass grows tall: a unicorn or a horse could carry you there.":
    "Lá longe, no planalto, há estranhas árvores-guarda-chuva. O caminho é longo e o capim é alto: um unicórnio ou um cavalo poderia te levar até lá.",
  "A mushroom that looks back": "Um cogumelo que olha de volta",
  "The mushroom": "O cogumelo",
  "A voice, not God's": "Uma voz, não a de Deus",
  "It is still coming up. Its eyes are closed.": "Ainda está brotando. Os olhos estão fechados.",
  "It tastes of violets and wet paint. All its eyes close at once.": "Tem gosto de violetas e tinta fresca. Todos os olhos se fecham ao mesmo tempo.",
  "The colours were always this loud. Someone had turned them down.": "As cores sempre gritaram assim. Alguém as tinha abaixado.",
  "For a moment you see pencil lines under everything.": "Por um momento você vê linhas de lápis debaixo de tudo.",
  "The sky is only paint, and the paint is cracking.": "O céu é só tinta, e a tinta está rachando.",
  "He did not make this. He was drawn here too.": "Ele não fez isto. Ele também foi desenhado aqui.",
  "Behind the cracks there is no heaven. There is another room.": "Atrás das rachaduras não há céu. Há outra sala.",
  "Look for the edge of the panel. There is more.": "Procure a borda do painel. Há mais.",
  "Everything goes back to its place. A little too neatly.": "Tudo volta ao seu lugar. Um pouco certo demais.",
  "What did you eat? No, the sky is fine. Do not look at the crack.": "O que você comeu? Não, o céu está bem. Não olhe para a rachadura.",
  "The argan tree": "A árvore de argan",
  "A goat in the argan tree": "Uma cabra na árvore de argan",
  "The goat": "A cabra",
  "Goats climb the argan tree to eat its fruit. They chew off the flesh and spit out the hard nut, and inside the nut is the seed that gives argan oil. In Morocco you can really see this.": "As cabras sobem na árvore de argan para comer a fruta. Elas mastigam a polpa e cospem o caroço duro, e dentro dele está a semente que dá o óleo de argan. No Marrocos isso existe de verdade.",
  "It looks down at you, chewing. From up here you are the one on the ground.": "Ela olha para você lá de cima, mastigando. Daqui, quem está no chão é você.",
  "It drops a nut near your foot. Someone could press oil from that.": "Ela deixa cair um caroço perto do seu pé. Alguém poderia tirar óleo dele.",
  "It climbed for one fruit. Then it saw the next one.": "Ela subiu por uma fruta. Aí viu a próxima.",
  "It is waiting its turn. The branch it wants is taken.": "Está esperando a vez. O galho que ela quer está ocupado.",
  "Mixing the colours…": "Misturando as cores…", "Waking the animals…": "Acordando os animais…",
  "It is locked from the other side. Something behind it stops breathing, and listens.": "Está trancada pelo outro lado. Alguma coisa atrás dela para de respirar, e escuta.",
  "Hell is closed for now.": "O inferno está fechado por enquanto.",
  "The light goes out.": "A luz se apaga.",
  "Even hell is shut tonight. So I give you back the morning, and your hunger with it. Do better.": "Até o inferno está fechado esta noite. Então devolvo a você a manhã, e a sua fome com ela. Faça melhor.",
  "The glass is as far as you can go. Earth is closed for now.": "O vidro é até onde você pode ir. A Terra está fechada por enquanto.",
  "Earth is closed for now: you can only look.": "A Terra está fechada por enquanto: você só pode olhar.",
  "The night sky": "O céu da noite",
  "Twelve figures of stars are awake above the garden. Look up at one, and it tells you its name.": "Doze figuras de estrelas estão acordadas sobre o jardim. Olhe para uma delas, e ela diz o nome.",
  "A strawberry taller than you": "Um morango mais alto que você",
  "The glass bubble": "A bolha de vidro",
  "A flower shut inside a bubble of glass. A proverb of the time: happiness is like glass, it soon breaks.": "Uma flor fechada numa bolha de vidro. Um provérbio da época: a felicidade é como o vidro, logo se quebra.",
  "A cracked egg, full of fruit": "Um ovo rachado, cheio de frutas",
  "A thistle with a door in it": "Um cardo com uma porta",
  "A hoopoe, as tall as you": "Uma poupa do seu tamanho",
  "A kingfisher, as tall as you": "Um martim-pescador do seu tamanho",
  "A duck, as tall as you": "Um pato do seu tamanho",
  "The waterfall to the sea": "A cachoeira para o mar",
  "The garden pours itself out here. Every drop that left the fountain ends as salt.": "O jardim se derrama aqui. Cada gota que saiu da fonte termina em sal.",
  "The great mussel": "O grande mexilhão",
  "It is as big as a boat, and it is open. In another part of the painting two people have climbed inside one, and somebody carries them away.": "É grande como um barco, e está aberto. Em outra parte da pintura duas pessoas entraram em um, e alguém as leva embora.",
  "The path down to the beach": "O caminho para a praia",
  "The beach": "A praia",
  "White sand, and the first sea. Nobody has ever left a footprint here. Yours are the only ones.": "Areia branca, e o primeiro mar. Ninguém jamais deixou uma pegada aqui. As suas são as únicas.",
  "Ask once more, and it will read you the story of the cave.": "Peça mais uma vez, e ele lerá para você o mito da caverna.",
  "A cow": "Uma vaca",
  "A calf": "Um bezerro",
  "A sheep": "Uma ovelha",
  "A lamb": "Um cordeiro",
  "A pig": "Um porco",
  "A piglet": "Um leitão",
  "She chews, and looks at you kindly. Wait a little: she has something for you.": "Ela rumina e olha para você com carinho. Espere um pouco: ela tem uma coisa para você.",
  "She knows what grows where she has been. She has never needed to eat it.": "Ela sabe o que cresce por onde passou. Nunca precisou comer.",
  "The calf licks your hand from wrist to fingertips, and is astonished by the taste.": "O bezerro lambe sua mão do pulso à ponta dos dedos e fica espantado com o gosto.",
  "It looks at you as if you had asked it a question about sheep.": "Ela olha para você como se você tivesse feito uma pergunta sobre ovelhas.",
  "The wool is warm from the sun, and goes on longer than your fingers.": "A lã está quente de sol e é mais funda do que os seus dedos.",
  "The lamb jumps straight up, for no reason at all, and seems as surprised as you.": "O cordeiro dá um pulo para o alto, sem motivo nenhum, e parece tão surpreso quanto você.",
  "The pig leans its whole weight against your leg. This is a great honour.": "O porco encosta todo o seu peso na sua perna. É uma grande honra.",
  "It squeaks, runs off, and comes back to see if you are still there.": "Ele guincha, sai correndo e volta para ver se você ainda está aí.",
  // the phone
  "Walk": "Andar",
  "Look": "Olhar",
  "Steer": "Guiar",
  "Left thumb: walk": "Polegar esquerdo: andar",
  "Push the circle where you want to go. Push it to the edge to run.": "Empurre o círculo para onde quer ir. Empurre até a borda para correr.",
  "Right thumb: look": "Polegar direito: olhar",
  "Drag on the right side to look around and choose your way.": "Arraste no lado direito para olhar em volta e escolher o caminho.",
  "Use both at once: the left walks, the right turns. Tap someone, or Use, to greet. Pet the unicorn or a horse, then tap Ride.": "Use os dois juntos: o esquerdo anda, o direito vira. Toque em alguém, ou em Usar, para cumprimentar. Faça carinho no unicórnio ou em um cavalo e toque em Montar.",
  "Tap to enter": "Toque para entrar",
  "For the whole screen, open this page in your browser from the menu of this app.": "Para usar a tela inteira, abra esta página no navegador pelo menu deste aplicativo.",
  "For the whole screen on an iPhone: Share, then Add to Home Screen.": "Para usar a tela inteira no iPhone: Compartilhar, depois Adicionar à Tela de Início.",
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
const DO = {"listen": "ouvir", "look at it": "olhar", "taste it": "provar", "greet": "cumprimentar", "pet": "fazer carinho", "ride": "montar", "climb down": "descer", "pay respects": "prestar homenagem",
  "look inside": "olhar lá dentro", "go down": "descer", "give back a fruit": "devolver uma fruta", "pry it open": "forçar a abertura",
  "look at its book": "olhar o livro dele", "take it": "pegá-la", "look into it": "olhar dentro dela", "take some": "pegar algumas", "plant a sapling": "plantar uma muda",
  "pick an apple": "colher uma maçã", "pick cherries": "colher cerejas", "pick a strawberry": "colher um morango",
  "pick blackberries": "colher amoras", "break open a watermelon": "abrir uma melancia",
  "look": "olhar", "enter": "entrar", "eat": "comer"};
const act = (pre, what) => DO[what] != null ? pre + DO[what] : null;
const RX = [
  [/^(E|F|R) to (.+)$/, (m, k, w) => act(k + ' para ', w)], [/^hold E to (.+)$/, (m, w) => act('segure E para ', w)],
  [/^Use to (.+)$/, (m, w) => act('Usar para ', w)], [/^hold Use to (.+)$/, (m, w) => act('segure Usar para ', w)],
  [/^(\d+) more to tear the thorns$/, (m, n) => 'faltam ' + n + ' para rasgar os espinhos'],
  [/^Strength (\d+)$/, (m, n) => 'Força ' + n], [/^speed (\d+)%$/, (m, n) => 'velocidade ' + n + '%'],
  [/^Gluttony (\d+)$/, (m, n) => 'Gula ' + n], [/^fruit eaten (\d+)$/, (m, n) => 'frutas comidas ' + n],
  [/^times eaten by the Prince (\d+)$/, (m, n) => 'vezes devorado pelo Príncipe ' + n], [/^(\d+)s in hell$/, (m, n) => n + 's no inferno'],
  [/^Respects paid: (\d+)$/, (m, n) => 'Homenagens prestadas: ' + n], [/^Eat (\d+) more fruit\.$/, (m, n) => 'Coma mais ' + n + (n === '1' ? ' fruta.' : ' frutas.')],
  [/^A pointed arch of pink stone, carved like the fountain, set into the rock where no one comes\. A veil of light fills it, and seven empty hollows ring the arch, each the size of a crystal\. (\d) of 7\.$/, (m, n) => 'Um arco ogival de pedra rosa, talhado como a fonte, cravado na rocha onde ninguém vem. Um véu de luz o preenche, e sete cavidades vazias rodeiam o arco, cada uma do tamanho de um cristal. ' + n + ' de 7.'],
  [/^It hears everything you do, and hangs it upside down\. \((\d)\/(\d)\)$/, (m, a, b) => 'Ele ouve tudo o que você faz, e pendura de cabeça para baixo. (' + a + '/' + b + ')'],
  [/^It sat so still that you took it for a stone\. It took you for something too\. \((\d)\/(\d)\)$/, (m, a, b) => 'Ficou tão quieto que você o tomou por uma pedra. Ele também tomou você por alguma coisa. (' + a + '/' + b + ')'],
  [/^The last of them\. Far off, one after another, the mountains open their eyes\.$/, () => 'O último deles. Ao longe, uma após a outra, as montanhas abrem os olhos.'],
  [/^Every watcher in Eden has been found\.$/, () => 'Todos os vigias do Éden foram encontrados.'],
  [/^It was watching you all along\. (\d) of (\d) owls found\.$/, (m, a, b) => 'Ela estava observando você o tempo todo. ' + a + ' de ' + b + ' corujas encontradas.'],
  [/^It comes away warm in your hand, humming\. (\d) of 7\.$/, (m, n) => 'Ele se solta morno na sua mão, vibrando. ' + n + ' de 7.'],
  [/^You press it into the earth\. It will grow while you walk\. (\d+) left\.$/, (m, n) => 'Você a enterra na terra. Ela vai crescer enquanto você caminha. Restam ' + n + '.'],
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
  if (out == null && /[.!?]\s/.test(core)) {                     // a paragraph that other scripts added to: sentence by sentence
    let any = false; const s = core.split(/(?<=[.!?])\s+/).map(p => { const t = whole(p); if (t != null) { any = true; return t; } return p; });
    if (any) out = s.join(' ');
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
  st.textContent = `#lang{position:fixed;left:24px;top:58px;z-index:55;padding:4px 10px;border:1px solid #f4ead6aa;border-radius:14px;background:#2b1216a6;color:#f4ead6;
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

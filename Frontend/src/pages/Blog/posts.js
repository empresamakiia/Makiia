/*
 * Matérias do Blog. Para publicar uma nova, acrescente um item em `posts`:
 *   id         endereço da matéria (/blog/<id>)
 *   cover      nome da foto em src/assets/blog/ (ou src/assets/vitrine/), sem a extensão
 *   takeaways  os três pontos do quadro "Em resumo"
 *   sections   [{ title, blocks }]; cada título entra no índice da matéria
 *   prompt     pedido pronto, mostrado no fim, para a pessoa copiar e usar no chat
 *   related    ids das matérias sugeridas no fim
 * Tipos de bloco: { p }, { list: [texto | [destaque, texto]] }, { steps: [...] }, { quote },
 *   { figure, alt, caption }, { figures: [{ photo, alt, caption }] }, { compare: { bad, good } },
 *   { table: { head, rows } }
 * O tempo de leitura é calculado pelo número de palavras.
 */

export const CATEGORIES = ["Branding", "Produto", "Dicas", "Bastidores"];

const posts = [
    {
        id: "makiia-2",
        category: "Produto",
        title: "MAKIIA 2: raciocínio criativo estendido chegou",
        summary: "Entenda o que muda na forma como a MAKIIA lê o seu briefing e mantém cada peça coerente com a campanha.",
        cover: "makiia-2",
        coverAlt: "Mesa verde-escura com caderno de esboços, celular e computador, vista de cima",
        takeaways: [
            "Antes de desenhar, a MAKIIA organiza o que você contou e pergunta o que falta.",
            "As escolhas de cor, fonte e tom valem para todas as peças da conversa.",
            "Cada ajuste parte da versão anterior, sem recomeçar do zero.",
        ],
        sections: [
            {
                title: "O que é raciocínio criativo estendido",
                blocks: [
                    { p: "Uma peça bonita não resolve uma campanha sozinha. O cartaz precisa combinar com o post, o post com o story, e os três com a marca que aparece na fachada da loja. Quando cada imagem nasce de um pedido isolado, essa ligação se perde." },
                    { p: "O raciocínio criativo estendido muda a ordem das coisas. Em vez de partir direto para a imagem, a MAKIIA primeiro entende o pedido: quem é o negócio, com quem ele fala, o que a pessoa deve fazer depois de ver a peça. Só então propõe caminhos visuais." },
                    { p: "É o que um bom designer faz na primeira reunião. A diferença é que aqui essa etapa acontece dentro da própria conversa." },
                ],
            },
            {
                title: "O que muda no seu dia a dia",
                blocks: [
                    { list: [
                        ["Você pode começar com pouco.", "Uma frase já abre a conversa. Se faltar uma informação importante, a MAKIIA pergunta."],
                        ["As decisões ficam valendo.", "A paleta que você aprovou no logo continua nas peças seguintes, sem precisar repetir os códigos de cor."],
                        ["Pedir ajuste ficou natural.", "“Deixe mais leve” ou “troque o fundo” mexem no que você apontou e preservam o resto."],
                    ] },
                    { quote: "A pergunta certa no começo economiza cinco versões no final." },
                ],
            },
            {
                title: "Como aproveitar melhor",
                blocks: [
                    { p: "Quanto mais concreto o contexto, melhor o ponto de partida. Três informações fazem mais diferença do que qualquer adjetivo:" },
                    { steps: [
                        ["O que você vende e para quem.", "“Pães de fermentação natural para quem mora no bairro” diz muito mais do que “padaria moderna”."],
                        ["O objetivo da campanha.", "Anunciar a inauguração, vender um lote parado e apresentar um produto novo pedem peças diferentes."],
                        ["Onde a peça vai aparecer.", "Story, cartaz na vitrine e post no feed têm tempos de leitura muito distintos."],
                    ] },
                    { p: "Se a sua marca já existe, cadastre o logo, as cores e as fontes em um brand kit. Assim a conversa começa com a identidade pronta, e não com um palpite." },
                ],
            },
            {
                title: "O que continua sendo seu",
                blocks: [
                    { p: "A MAKIIA propõe, mas a decisão é de quem conhece o negócio. Confira sempre preço, data, endereço e nome do produto antes de publicar. E desconfie de uma peça que parece linda, mas não diz o que você queria dizer: nesse caso, o melhor ajuste é voltar ao objetivo." },
                ],
            },
        ],
        prompt: "Tenho uma [tipo de negócio] em [cidade ou bairro]. Quero uma campanha para [objetivo], falando com [público]. Antes de criar, me faça as perguntas que faltarem.",
        related: ["ajustes", "briefing", "bastidores"],
    },
    {
        id: "cafeteria",
        category: "Bastidores",
        title: "Do zero: a identidade de uma cafeteria em uma conversa",
        summary: "Acompanhe as decisões por trás da Grão & Prosa, marca fictícia que aparece nos exemplos da MAKIIA.",
        cover: "cafeteria",
        coverAlt: "Barista preparando café atrás do balcão de uma cafeteria com luz quente",
        takeaways: [
            "O conceito veio antes da cor: um café para quem quer ficar, não para quem está com pressa.",
            "Duas direções foram comparadas com a mesma frase, para julgar o estilo e não o texto.",
            "A embalagem foi o teste final: se funciona em papel kraft, funciona no resto.",
        ],
        sections: [
            {
                title: "O ponto de partida",
                blocks: [
                    { p: "A Grão & Prosa não existe. Criamos a marca para mostrar, do começo ao fim, como uma identidade toma forma. O pedido inicial foi curto, do jeito que muita gente escreve: “quero o logo e as peças de uma cafeteria de bairro, com torra própria”." },
                    { p: "Dá para desenhar a partir disso, mas o resultado seria igual ao de qualquer cafeteria. Faltava saber o que ela tem de só dela. A resposta estava no nome: grão é o produto, prosa é o motivo para ficar mais um pouco." },
                    { quote: "Um café para quem quer conversar, não para quem está com pressa." },
                    { p: "Essa frase virou o filtro de todas as escolhas. Sempre que surgia uma dúvida, a pergunta era a mesma: isso combina com uma conversa sem pressa?" },
                ],
            },
            {
                title: "Duas direções, a mesma frase",
                blocks: [
                    { p: "Em vez de dez opções parecidas, comparamos duas bem diferentes. A primeira é artesanal: grãos, sacaria, sombra, letra com serifa. A segunda é minimalista: luz da manhã, muito espaço vazio, poucas palavras." },
                    { figures: [
                        { photo: "graos-cafe", alt: "Grãos de café torrados saindo de um saco de juta", caption: "Direção artesanal: escura, quente e com textura." },
                        { photo: "cafe-coado", alt: "Café coado em jarra de vidro sobre mesa iluminada pelo sol", caption: "Direção minimalista: clara, calma e com espaço." },
                    ] },
                    { p: "O detalhe importante é que as duas usavam o mesmo texto. Quando o texto muda junto com o estilo, fica difícil saber do que você gostou." },
                    { p: "A artesanal venceu, porque a torra própria é o que diferencia a casa. Mas a minimalista não foi para o lixo: ela virou o tom das peças de fim de tarde, quando o assunto é pausa." },
                ],
            },
            {
                title: "As regras que saíram daí",
                blocks: [
                    { list: [
                        ["Cores:", "marrom da torra como base, creme no lugar do branco e um dourado discreto para destacar."],
                        ["Fontes:", "uma serifada para o nome e as chamadas; uma sem serifa para preço, horário e endereço."],
                        ["Fotos:", "luz lateral, um elemento principal e nada de fundo branco de estúdio."],
                        ["Texto:", "frases curtas, sem exclamação. Quem conversa não grita."],
                    ] },
                ],
            },
            {
                title: "O teste da embalagem",
                blocks: [
                    { figure: "embalagem-cafe", alt: "Embalagem de papel kraft lisa, em pé, sobre fundo claro", caption: "Papel kraft absorve tinta e escurece as cores: um bom teste para o logo." },
                    { p: "Logo em tela clara quase sempre funciona. No papel kraft, a história é outra: as cores escurecem, as linhas finas somem e o dourado fica parecido com o próprio papel. Por isso a versão de uma cor só foi definida logo no início." },
                    { p: "Se você está criando a sua marca, escolha cedo a aplicação mais difícil: a embalagem, o bordado do uniforme, o adesivo pequeno. Se ela passar, o resto vem fácil." },
                ],
            },
        ],
        prompt: "Quero criar a identidade de [nome do negócio]. O que temos de diferente é [diferencial]. Mostre duas direções bem diferentes usando a mesma frase: “[frase curta]”.",
        related: ["bastidores", "brand-kit", "paleta"],
    },
    {
        id: "foto-produto",
        category: "Dicas",
        title: "Foto de produto com o celular: o básico que resolve",
        summary: "Janela, fundo liso e três enquadramentos. Um roteiro simples para ter boas fotos sem alugar estúdio.",
        cover: "foto-produto",
        coverAlt: "Pessoa fotografando mangas cortadas com o celular, vista de cima",
        takeaways: [
            "A luz da janela, de lado, vale mais do que qualquer filtro.",
            "Fotografe sempre em três distâncias: inteiro, detalhe e em uso.",
            "Deixe espaço vazio em volta do produto para o texto caber depois.",
        ],
        sections: [
            {
                title: "Comece pela luz",
                blocks: [
                    { p: "Apague a lâmpada da cozinha. Luz de teto cria sombra dura e deixa tudo amarelado. Leve o produto para perto de uma janela, com a luz entrando de lado, e observe: a textura aparece, as cores ficam corretas e a sombra ganha suavidade." },
                    { p: "Se o sol estiver batendo direto, pendure um tecido branco fino na frente da janela. Se o lado oposto ficar escuro demais, apoie uma folha de papel branco ali para devolver um pouco de luz." },
                    { figure: "foto-produto-celular", alt: "Mãos segurando um celular enquanto fotografam um prato em luz natural", caption: "Luz natural, um assunto só e o celular paralelo à mesa." },
                ],
            },
            {
                title: "Limpe o fundo",
                blocks: [
                    { p: "O fundo conta tanto quanto o produto. Uma cartolina, um tecido liso ou uma tábua de madeira resolvem quase todos os casos. Escolha um tom que apareça na sua paleta, e as fotos já nascem com cara da sua marca." },
                    { p: "Objetos de apoio ajudam quando explicam alguma coisa: a manga inteira ao lado da fatiada, o grão ao lado da xícara. Se o objeto está lá só para encher espaço, tire." },
                ],
            },
            {
                title: "Faça três fotos, não trinta",
                blocks: [
                    { steps: [
                        ["O produto inteiro.", "De frente ou de cima, centralizado. É a foto do catálogo e do cardápio."],
                        ["O detalhe.", "A casca do pão, a costura, o rótulo. É a foto que dá vontade."],
                        ["Em uso.", "Na mão, na mesa, no corpo. É a foto que mostra tamanho e situação."],
                    ] },
                    { p: "Repita cada uma duas ou três vezes, toque na tela para focar e limpe a lente antes. Parece bobagem, mas lente engordurada é a causa mais comum de foto sem nitidez." },
                ],
            },
            {
                title: "Pense no texto antes de clicar",
                blocks: [
                    { p: "Boa parte das fotos de produto vai receber um preço, um nome ou uma chamada por cima. Se o produto ocupa o quadro inteiro, não sobra lugar. Afaste o celular um passo e deixe um terço da imagem vazio. Dá para cortar depois; inventar espaço é bem mais difícil." },
                    { compare: {
                        bad: "Produto colado nas bordas, três objetos disputando atenção, luz do teto e zoom digital.",
                        good: "Produto com folga em volta, fundo liso, luz de janela e o celular mais perto em vez do zoom.",
                    } },
                ],
            },
        ],
        prompt: "Vou enviar a foto do meu produto. Crie um post com ela, use o espaço vazio à [esquerda/direita] para a chamada “[chamada]” e mantenha as cores da minha marca.",
        related: ["chamada", "formatos", "paleta"],
    },
    {
        id: "ajustes",
        category: "Produto",
        title: "Como pedir ajustes sem recomeçar do zero",
        summary: "“Não gostei” não ajuda ninguém. Aprenda a apontar o que muda, o que fica e até onde ir.",
        cover: "ajustes",
        coverAlt: "Pessoa digitando em um notebook, em ambiente escuro",
        takeaways: [
            "Diga o que muda e também o que deve ficar igual.",
            "Peça uma mudança por vez quando ainda não tiver certeza.",
            "Troque o adjetivo por um efeito: o que a pessoa deve sentir ou notar.",
        ],
        sections: [
            {
                title: "O problema do “não gostei”",
                blocks: [
                    { p: "A primeira versão raramente é a última, e tudo bem. O que trava o processo é a resposta vaga. “Não gostei” pode ser a cor, a fonte, a foto ou o texto, e quem está do outro lado vai ter que adivinhar." },
                    { p: "Antes de escrever, olhe para a peça por dez segundos e complete a frase: “o que me incomoda é…”. A resposta quase sempre é uma coisa só." },
                ],
            },
            {
                title: "A fórmula: muda, fica, até onde",
                blocks: [
                    { steps: [
                        ["O que muda.", "“Troque a foto por uma xícara vista de lado.”"],
                        ["O que fica.", "“Mantenha a fonte e a posição do nome.”"],
                        ["Até onde ir.", "“Uma mudança pequena” ou “pode arriscar bastante”."],
                    ] },
                    { p: "A segunda parte é a mais esquecida e a que mais evita frustração. Sem ela, um pedido para clarear o fundo pode trocar também a fonte que você já tinha aprovado." },
                    { compare: {
                        bad: "Não gostei, deixa mais moderno.",
                        good: "Deixe o fundo claro e tire os ornamentos. Mantenha o nome da marca e a foto da xícara. Quero que pareça mais calmo.",
                    } },
                ],
            },
            {
                title: "Um exemplo, duas versões",
                blocks: [
                    { figures: [
                        { photo: "cafe-minimalista", alt: "Caneca branca sobre mesa branca, em composição clara", caption: "“Deixe mais minimalista”: menos elementos e mais respiro." },
                        { photo: "cafe-forte", alt: "Xícara de café com sombra marcada sobre mesa de madeira alaranjada", caption: "“Agora um tom mais ousado”: contraste e cor forte." },
                    ] },
                    { p: "Repare que o assunto é o mesmo: um café, uma xícara. O que mudou foi a intenção. Quando você descreve a intenção, a peça inteira acompanha: luz, cor, espaço e texto." },
                ],
            },
            {
                title: "Quando vale recomeçar",
                blocks: [
                    { p: "Se você já pediu quatro ajustes e a peça continua errada, o problema provavelmente não está nela. Volte ao briefing e confira o objetivo e o público. É comum descobrir que a peça responde muito bem a uma pergunta que você não queria fazer." },
                    { p: "Abrir uma conversa nova com o objetivo mais claro costuma ser mais rápido do que insistir no décimo ajuste." },
                ],
            },
        ],
        prompt: "Na última versão, mude [elemento] para [como deve ficar]. Mantenha [o que já está aprovado]. Quero que a pessoa sinta [sensação] ao ver a peça.",
        related: ["makiia-2", "briefing", "chamada"],
    },
    {
        id: "brand-kit",
        category: "Dicas",
        title: "Do logo ao brand kit: o que entregar ao cliente",
        summary: "Uma lista objetiva do que precisa estar no pacote para a marca sobreviver depois que você sair do projeto.",
        cover: "brand-kit",
        coverAlt: "Envelope preto e cartão em branco sobre uma mesa redonda de mármore",
        takeaways: [
            "Entregue o logo em quatro versões: completo, reduzido, claro e de uma cor.",
            "Cor sem código não é cor: informe sempre o hexadecimal.",
            "Uma página com três regras é mais usada do que um manual de oitenta.",
        ],
        sections: [
            {
                title: "Por que só o logo não basta",
                blocks: [
                    { p: "Você entrega o logo, o cliente agradece e, duas semanas depois, ele aparece esticado em um fundo verde. Não é má vontade: ninguém explicou como usar. O brand kit existe para isso. É o conjunto mínimo que permite a outra pessoa criar uma peça nova sem perguntar nada." },
                ],
            },
            {
                title: "A lista do que entregar",
                blocks: [
                    { figure: "brand-kit-amostras", alt: "Amostras de cor e papéis claros espalhados sobre a mesa", caption: "Cor, papel e tipografia decididos juntos: é isso que o kit registra." },
                    { list: [
                        ["Logo completo e reduzido.", "O símbolo sozinho vai para a foto de perfil e para o ícone do site."],
                        ["Versão para fundo claro, para fundo escuro e de uma cor.", "Essa última serve para carimbo, bordado e nota fiscal."],
                        ["Paleta com códigos.", "De três a cinco cores, cada uma com o hexadecimal e o papel que cumpre."],
                        ["Fontes com nome e peso.", "Uma para títulos, outra para textos, e onde baixar cada uma."],
                        ["Dois ou três exemplos prontos.", "Um post, um cartaz, um cartão. Exemplo ensina mais do que regra."],
                    ] },
                ],
            },
            {
                title: "Qual arquivo para qual uso",
                blocks: [
                    { table: {
                        head: ["Formato", "Quando usar"],
                        rows: [
                            ["SVG", "Site, aplicativo e tudo o que precisa crescer sem perder qualidade"],
                            ["PDF", "Gráfica e apresentações; mantém vetores e fontes"],
                            ["PNG", "Redes sociais e documentos; aceita fundo transparente"],
                            ["JPG", "Fotos e peças finais com fundo; evite para o logo"],
                        ],
                    } },
                    { p: "Organize em pastas com nomes que o cliente entenda: “logo para impressão” é melhor do que “final_v3_vetor”." },
                ],
            },
            {
                title: "As três regras que cabem em uma página",
                blocks: [
                    { steps: [
                        ["Espaço.", "Nada encosta no logo. Use a altura de uma letra como margem mínima."],
                        ["Tamanho mínimo.", "Defina a menor largura em que o nome ainda se lê; abaixo disso, entra o símbolo."],
                        ["O que nunca fazer.", "Esticar, trocar a cor, pôr sombra. Mostre com imagens."],
                    ] },
                    { p: "Na MAKIIA, o logo, as cores e as fontes podem ficar salvos em um brand kit, que você escolhe ao abrir uma conversa. Para quem atende vários clientes, é o jeito mais simples de não misturar as marcas." },
                ],
            },
        ],
        prompt: "Com base no logo e nas cores da minha marca, crie um cartão, um post e um cartaz de exemplo para eu incluir no brand kit do cliente.",
        related: ["consistencia", "tipografia", "cafeteria"],
    },
    {
        id: "bastidores",
        category: "Bastidores",
        title: "Bastidores: como a MAKIIA pensa uma identidade",
        summary: "Conheça o processo por trás de uma campanha coerente, da primeira pergunta à última peça.",
        cover: "bastidores",
        coverAlt: "Mão desenhando um ornamento a lápis em um caderno aberto",
        takeaways: [
            "Uma identidade é um conjunto de decisões, e não um desenho.",
            "Cada escolha precisa ter um motivo ligado ao negócio.",
            "Comparar caminhos diferentes ensina mais do que refinar um só.",
        ],
        sections: [
            {
                title: "Primeiro, as perguntas",
                blocks: [
                    { p: "Quando alguém pede um logo, a vontade é desenhar logo. Só que o desenho é a parte visível de uma série de decisões: com quem a marca fala, o que promete, com o que não quer ser confundida. Por isso o processo começa por perguntas simples." },
                    { list: [
                        "O que você faz, em uma frase que sua avó entenderia?",
                        "Quem compra hoje e quem você gostaria que comprasse?",
                        "Que marcas o seu cliente já admira, mesmo de outras áreas?",
                        "O que você não quer parecer de jeito nenhum?",
                    ] },
                    { p: "A última costuma ser a mais reveladora. Saber o que evitar corta metade dos caminhos de uma vez." },
                ],
            },
            {
                title: "Depois, os caminhos",
                blocks: [
                    { figure: "bastidores-caderno", alt: "Pessoa rascunhando ideias em um caderno espiral ao lado do computador", caption: "Rascunho serve para descartar rápido: quanto mais cedo, mais barato." },
                    { p: "Com as respostas na mesa, surgem caminhos. Não são variações da mesma ideia em outras cores: cada um parte de uma leitura diferente do negócio. Para uma marca de velas, por exemplo, um caminho pode falar do ritual de acender, outro do perfume e outro do trabalho feito à mão." },
                    { p: "Comparar caminhos tão diferentes tem uma vantagem: você descobre o que pensa. Muita gente só entende o que quer ao ver algo que não quer." },
                ],
            },
            {
                title: "Então, o sistema",
                blocks: [
                    { p: "Escolhido o caminho, ele vira regra. A cor principal, a de apoio, as fontes, o tipo de foto, o jeito de escrever. É aqui que uma ideia bonita vira identidade, porque passa a funcionar em qualquer peça, e não só na que você aprovou." },
                    { quote: "Se a marca só funciona com o logo no canto, ainda não é uma identidade." },
                    { p: "Um teste simples: cubra o logo com o dedo. Se ainda dá para reconhecer de quem é a peça, o sistema está de pé." },
                ],
            },
            {
                title: "Por fim, as peças",
                blocks: [
                    { p: "Post, story e cartaz entram quando as regras já existem, e por isso saem mais rápido. Se uma peça pede uma exceção, vale perguntar se ela está errada ou se a regra ficou estreita demais. As duas coisas acontecem." },
                    { p: "E o trabalho não termina na entrega. Marca viva encontra situações novas o tempo todo: uma promoção, uma parceria, uma data especial. Um bom sistema tem folga para isso." },
                ],
            },
        ],
        prompt: "Quero criar uma identidade visual. Comece me perguntando o que você precisa saber sobre o negócio, uma pergunta por vez, e depois proponha três caminhos bem diferentes.",
        related: ["cafeteria", "makiia-2", "consistencia"],
    },
    {
        id: "chamada",
        category: "Dicas",
        title: "A chamada do cartaz: como escrever em até sete palavras",
        summary: "Quem passa na calçada não para. Veja como dizer o essencial antes que a pessoa vire a esquina.",
        cover: "chamada",
        coverAlt: "Letreiro de neon com a palavra Open aceso em uma janela à noite",
        takeaways: [
            "Uma peça, uma ideia. Se há duas, faça duas peças.",
            "Comece pelo que a pessoa ganha, e não pelo que você vende.",
            "Leia em voz alta: se faltar ar, corte.",
        ],
        sections: [
            {
                title: "A regra da calçada",
                blocks: [
                    { p: "Imagine alguém andando com o celular na mão, pensando no almoço. O seu cartaz tem dois ou três segundos. Nesse tempo cabem poucas palavras, e é por isso que o letreiro de neon da foto funciona tão bem: ele resolve tudo em uma." },
                    { figure: "chamada-outdoor", alt: "Outdoor em branco com moldura amarela em uma parede de rua", caption: "Antes de desenhar, escreva a frase que caberia aqui para quem passa de carro." },
                    { p: "Sete palavras não é lei, é um freio. Obriga você a escolher o que importa e a mandar o resto para o texto de apoio." },
                ],
            },
            {
                title: "Quatro jeitos de começar",
                blocks: [
                    { list: [
                        ["O ganho:", "“Durma sem ouvir a rua.” Para janelas antirruído."],
                        ["A novidade:", "“O pão das seis agora sai às cinco.” Para a padaria que mudou de horário."],
                        ["A cena:", "“Domingo, rede e bolo de fubá.” Para uma pousada."],
                        ["O convite:", "“Traga sua caneca, o café é nosso.” Para uma ação de bairro."],
                    ] },
                    { p: "Nenhuma delas usa “qualidade”, “excelência” ou “soluções”. São palavras que cabem em qualquer empresa e, por isso, não dizem nada sobre a sua." },
                ],
            },
            {
                title: "Corte até doer um pouco",
                blocks: [
                    { p: "Escreva a frase como sairia naturalmente e depois risque. Tire o nome da empresa, que já está no logo. Tire os adjetivos em dupla. Tire o “venha conferir”." },
                    { compare: {
                        bad: "Venha conferir nossa nova linha de sorvetes artesanais com sabores incríveis para o verão!",
                        good: "O verão cabe numa casquinha.",
                    } },
                    { p: "A segunda não explica que o sorvete é artesanal. Não precisa: a foto mostra, e o texto de apoio completa." },
                ],
            },
            {
                title: "Hierarquia: o que vem primeiro",
                blocks: [
                    { steps: [
                        ["A chamada.", "A maior coisa da peça depois da imagem."],
                        ["A informação que decide.", "Preço, data ou endereço. Escolha uma para destacar."],
                        ["O resto.", "Logo, regras e contato, menores e juntos."],
                    ] },
                    { p: "Para conferir, afaste a peça até ela ficar do tamanho de um selo. O que você ainda consegue ler é o que o público vai lembrar." },
                ],
            },
        ],
        prompt: "Escreva dez chamadas de até sete palavras para [produto ou evento]. Público: [quem]. Evite “qualidade”, “excelência” e “venha conferir”. Depois crie um cartaz com a melhor.",
        related: ["tipografia", "foto-produto", "formatos"],
    },
    {
        id: "briefing",
        category: "Branding",
        title: "Como criar um briefing que funciona de verdade",
        summary: "Um bom projeto começa com uma ideia bem contada. Veja o que escrever, o que cortar e um modelo para copiar.",
        cover: "briefing",
        coverAlt: "Pessoas em volta de uma mesa redonda escrevendo ideias em cartões coloridos",
        takeaways: [
            "Cinco respostas bastam: negócio, público, objetivo, tom e onde vai aparecer.",
            "Exemplos concretos dizem mais do que adjetivos.",
            "Conte também o que você não quer.",
        ],
        sections: [
            {
                title: "O que um briefing precisa responder",
                blocks: [
                    { p: "Briefing não é formulário de agência. É uma conversa resumida: o que você quer, para quem e por quê. Na MAKIIA funciona igual. Ela não sabe que a sua confeitaria fica em frente a uma escola, nem que metade dos clientes pede sem açúcar. Se isso importa, precisa estar escrito." },
                    { steps: [
                        ["O negócio.", "O que você faz e o que só você faz."],
                        ["O público.", "Uma pessoa de verdade, e não “homens e mulheres de 18 a 60 anos”."],
                        ["O objetivo.", "O que a pessoa deve fazer depois de ver a peça."],
                        ["O tom.", "Como a marca falaria se fosse gente."],
                        ["O lugar.", "Feed, story, vitrine, embalagem."],
                    ] },
                ],
            },
            {
                title: "Troque adjetivos por exemplos",
                blocks: [
                    { p: "“Moderno”, “elegante” e “clean” significam uma coisa para cada pessoa. Um exemplo concreto elimina a dúvida: o cardápio daquele restaurante, a capa de um disco, a cor da porta da loja." },
                    { compare: {
                        bad: "Quero um logo moderno e elegante para minha loja de roupas.",
                        good: "Loja de roupas de linho, feitas em Minas. Clientes de 35 a 50 anos que preferem poucas peças e boas. Quero algo calmo, como etiqueta costurada à mão. Nada de dourado.",
                    } },
                    { p: "O segundo pedido tem uma frase a mais e elimina dezenas de versões erradas." },
                ],
            },
            {
                title: "Diga o que não quer",
                blocks: [
                    { figure: "briefing-equipe", alt: "Equipe reunida diante de uma parede escura coberta de notas coloridas", caption: "Com mais gente decidindo, combinem o objetivo antes de escrever o pedido." },
                    { p: "Restrição ajuda a criar. Se o concorrente usa vermelho, avise. Se a família já cansou de ver folhinha verde em produto natural, avise também. Cada “não” bem colocado poupa uma rodada." },
                    { p: "Se a decisão passa por mais de uma pessoa, alinhem isso antes. A maior parte dos ajustes sem fim não é problema de design: são duas pessoas querendo coisas diferentes." },
                ],
            },
            {
                title: "Não precisa estar perfeito",
                blocks: [
                    { p: "Se você só tem uma ideia solta, comece com ela. Na MAKIIA, o que faltar vira pergunta durante a conversa. O briefing completo é um atalho, e não uma exigência." },
                    { p: "Guarde o texto que funcionou. Na próxima campanha, metade dele continua valendo, e você só troca o objetivo." },
                ],
            },
        ],
        prompt: "Negócio: [o que faço e o que só eu faço]. Público: [uma pessoa de verdade]. Objetivo: [o que ela deve fazer]. Tom: [como a marca fala]. Onde: [formatos]. Não quero: [o que evitar].",
        related: ["makiia-2", "ajustes", "paleta"],
    },
    {
        id: "paleta",
        category: "Branding",
        title: "Paleta de cores: como escolher a certa para a sua campanha",
        summary: "Cores que traduzem a personalidade do seu negócio e continuam legíveis no cartaz, no story e no cardápio.",
        cover: "paleta",
        coverAlt: "Leques de amostras de cor abertos, do roxo ao amarelo",
        takeaways: [
            "Comece por uma foto do seu produto, não por um círculo cromático.",
            "Divida os papéis: cerca de 60% base, 30% apoio, 10% destaque.",
            "Confira o contraste antes de aprovar; cor bonita que não se lê não serve.",
        ],
        sections: [
            {
                title: "Comece pelo que você já tem",
                blocks: [
                    { p: "A melhor paleta costuma estar no balcão. O marrom da torra, o verde do manjericão, o azulejo da cozinha: são cores que o cliente já liga a você. Tire uma foto do produto com boa luz e separe os três tons que mais aparecem." },
                    { figure: "paleta-referencias", alt: "Mãos comparando amostras de textura e cor em tons quentes sobre a mesa", caption: "Juntar referências físicas evita cores que só existem na tela." },
                    { p: "Esse caminho tem outra vantagem: as fotos vão combinar com o layout sem esforço, porque a cor nasceu delas." },
                ],
            },
            {
                title: "Dê um papel para cada cor",
                blocks: [
                    { p: "Cinco cores com o mesmo peso brigam entre si. A divisão 60, 30 e 10, emprestada da decoração de interiores, resolve quase sempre:" },
                    { table: {
                        head: ["Papel", "Quanto", "Onde aparece"],
                        rows: [
                            ["Base", "60%", "Fundo e grandes áreas; costuma ser neutra"],
                            ["Apoio", "30%", "Blocos, molduras e ilustrações"],
                            ["Destaque", "10%", "Botão, preço e o que precisa ser visto primeiro"],
                        ],
                    } },
                    { p: "Se tudo está em destaque, nada está. Guarde a cor mais forte para uma única coisa por peça." },
                ],
            },
            {
                title: "Faça o teste da leitura",
                blocks: [
                    { p: "Amarelo claro sobre branco é bonito no estudo de cores e invisível no celular ao sol. A referência internacional de acessibilidade, a WCAG, pede contraste mínimo de 4,5 para 1 em textos comuns e de 3 para 1 em textos grandes. Há verificadores gratuitos na internet: basta colar os dois códigos." },
                    { p: "Sem ferramenta à mão, veja a peça em preto e branco. Se o texto sumir no cinza, o contraste está baixo." },
                ],
            },
            {
                title: "Uma paleta para a marca, outra para a campanha",
                blocks: [
                    { p: "A marca mantém suas cores o ano inteiro, mas a campanha pode trazer uma convidada. No Natal, no verão ou em um lançamento, troque a cor de apoio e mantenha a base e o destaque. As pessoas sentem a novidade e continuam reconhecendo quem está falando." },
                    { quote: "Mude uma cor e é campanha. Mude todas e é outra marca." },
                ],
            },
        ],
        prompt: "Monte uma paleta de cinco cores para [negócio], a partir da foto que vou enviar. Diga o papel de cada cor (base, apoio, destaque) e mostre um exemplo de post.",
        related: ["tipografia", "consistencia", "briefing"],
    },
    {
        id: "tipografia",
        category: "Branding",
        title: "Como escolher a fonte certa para a sua marca",
        summary: "A letra fala antes do texto. Um guia direto para escolher, combinar e não se arrepender na gráfica.",
        cover: "tipografia",
        coverAlt: "Gavetas de madeira com tipos antigos de impressão",
        takeaways: [
            "Duas fontes bastam: uma com personalidade, outra para ler.",
            "Teste com o nome da sua marca e com acentos, nunca só com “Aa”.",
            "Confira a licença antes de usar em logo ou embalagem.",
        ],
        sections: [
            {
                title: "A letra fala antes do texto",
                blocks: [
                    { p: "Escreva “advocacia” com letra de festa infantil e ninguém confia. Antes de ler a palavra, a pessoa já sentiu alguma coisa. Essa primeira impressão vem de poucos traços:" },
                    { list: [
                        ["Com serifa,", "aqueles pezinhos nas pontas: lembra livro, tradição, cuidado."],
                        ["Sem serifa:", "direta e atual; funciona bem em tela pequena."],
                        ["Manuscrita:", "próxima e artesanal, mas cansa em textos longos."],
                        ["De exibição:", "cheia de personalidade; use grande e em poucas palavras."],
                    ] },
                ],
            },
            {
                title: "Combine contraste, não semelhança",
                blocks: [
                    { p: "Duas fontes parecidas dão a impressão de erro. Duas bem diferentes parecem escolha. O par mais seguro é uma serifada marcante nos títulos com uma sem serifa discreta nos textos, ou o contrário." },
                    { figure: "tipografia-esbocos", alt: "Mão desenhando estudos de letras coloridas em um caderno espiral", caption: "O mesmo nome em vários estilos: é assim que a diferença aparece." },
                    { p: "Se bater dúvida, use uma família só e varie o peso. Um título bem pesado com texto leve já cria hierarquia, sem risco nenhum." },
                ],
            },
            {
                title: "Teste na vida real",
                blocks: [
                    { steps: [
                        ["Escreva o nome da sua marca.", "Uma fonte linda pode ter justamente o seu “R” esquisito."],
                        ["Teste acentos e cedilha.", "“Pão”, “coração”, “açaí”. Muita fonte gratuita não tem esses caracteres."],
                        ["Digite números.", "Preço e telefone aparecem o tempo todo."],
                        ["Diminua bastante.", "Se a letra fecha no tamanho de um cartão, não serve para o endereço."],
                    ] },
                ],
            },
            {
                title: "Olhe a licença",
                blocks: [
                    { p: "Fonte gratuita nem sempre é livre para uso comercial. Muitas liberam só o uso pessoal, e descobrir isso depois de imprimir mil caixas é caro. As famílias do Google Fonts têm licença aberta e permitem uso comercial, o que as torna um bom começo." },
                    { p: "Anote no brand kit o nome da fonte, os pesos usados e de onde ela veio. Quem for criar a próxima peça agradece." },
                ],
            },
        ],
        prompt: "Sugira três pares de fontes para [negócio], que quer parecer [sensação]. Mostre cada par com o nome da marca, uma frase com acentos e um preço.",
        related: ["paleta", "brand-kit", "chamada"],
    },
    {
        id: "consistencia",
        category: "Dicas",
        title: "Consistência visual do primeiro post à campanha completa",
        summary: "Faça todas as peças falarem a mesma língua sem deixar o feed com cara de planilha.",
        cover: "consistencia",
        coverAlt: "Etiquetas, envelope e cartões em tons de papel, alinhados sobre fundo preto",
        takeaways: [
            "Escolha o que nunca muda e o que pode mudar, e escreva isso.",
            "Monte três modelos e repita, em vez de inventar um por post.",
            "Veja as peças lado a lado antes de publicar a primeira.",
        ],
        sections: [
            {
                title: "Consistente não é igual",
                blocks: [
                    { p: "Existe um medo comum de que seguir regras deixe tudo repetitivo. Acontece quando tudo é regra. Marcas reconhecíveis fixam poucas coisas e brincam com o resto, como uma série que troca a história a cada episódio e mantém a abertura." },
                    { table: {
                        head: ["Não muda", "Pode mudar"],
                        rows: [
                            ["Cores de base e fontes", "Cor de apoio da campanha"],
                            ["Margens e posição do logo", "Enquadramento da foto"],
                            ["Jeito de escrever", "Assunto e formato"],
                        ],
                    } },
                ],
            },
            {
                title: "Três modelos resolvem o mês",
                blocks: [
                    { p: "Em vez de começar cada post em uma tela vazia, monte três estruturas e alterne entre elas:" },
                    { steps: [
                        ["Produto.", "Foto grande, nome e preço. Pouquíssimo texto."],
                        ["Ideia.", "Fundo liso e uma frase. Bom para dica, opinião ou depoimento."],
                        ["Aviso.", "Data, horário, endereço. A informação vem primeiro."],
                    ] },
                    { p: "Alternando os três, o feed ganha ritmo, e você decide só o conteúdo, não o layout." },
                ],
            },
            {
                title: "Olhe o conjunto",
                blocks: [
                    { figure: "consistencia-papelaria", alt: "Papéis, envelope e flores organizados sobre fundo verde-claro", caption: "Peças vistas juntas revelam o que uma por uma escondem." },
                    { p: "Peças aprovadas uma a uma enganam. Coloque todas na mesma tela, pequenas, e procure a estranha: aquela com a foto fria demais, o título centralizado sem motivo, a margem apertada. Ela salta aos olhos quando está em grupo." },
                ],
            },
            {
                title: "Como manter isso com mais gente",
                blocks: [
                    { p: "Consistência se perde na troca de mãos. Deixe as cores, as fontes e o logo em um lugar só e junte as conversas da mesma campanha em um projeto. Quem chegar depois encontra o que já foi decidido, em vez de adivinhar pelo último post." },
                    { p: "E aceite exceções, desde que sejam de propósito. Uma peça fora do padrão, uma vez por campanha, chama atenção justamente porque as outras seguem a regra." },
                ],
            },
        ],
        prompt: "Crie três modelos de post para a minha marca: um de produto, um de ideia e um de aviso. Use as mesmas cores, fontes e margens nos três.",
        related: ["brand-kit", "formatos", "paleta"],
    },
    {
        id: "formatos",
        category: "Dicas",
        title: "Os formatos certos para cada canal",
        summary: "As medidas que funcionam hoje no feed, no story, no WhatsApp e na gráfica, e como adaptar sem cortar o logo.",
        cover: "formatos",
        coverAlt: "Mão segurando um celular com um story de sorveteria, sobre mesa clara com café, teclado e folhas",
        takeaways: [
            "No feed do Instagram, prefira o vertical 1080 × 1350.",
            "Em story e reels, mantenha o texto longe do topo e da base.",
            "Para impressão, trabalhe em 300 dpi e deixe 3 mm de sangria.",
        ],
        sections: [
            {
                title: "A tabela para salvar",
                blocks: [
                    { table: {
                        head: ["Onde", "Medida (px)", "Proporção"],
                        rows: [
                            ["Instagram, feed vertical", "1080 × 1350", "4:5"],
                            ["Instagram, feed alto", "1080 × 1440", "3:4"],
                            ["Story, reels e status do WhatsApp", "1080 × 1920", "9:16"],
                            ["Post quadrado", "1080 × 1080", "1:1"],
                            ["Imagem de link (Facebook e LinkedIn)", "1200 × 630", "1,91:1"],
                            ["Miniatura do YouTube", "1280 × 720", "16:9"],
                        ],
                    } },
                    { p: "As redes mudam essas medidas de tempos em tempos. Antes de uma campanha grande, confira a prévia no próprio aplicativo." },
                ],
            },
            {
                title: "Vertical ocupa mais tela",
                blocks: [
                    { p: "No celular, um post 4:5 ocupa bem mais espaço do que um quadrado, e espaço é atenção. Só que a grade do perfil hoje mostra as miniaturas em 3:4, então o 4:5 perde uma faixa fina nas laterais. Deixe o título e o logo um pouco para dentro e ninguém nota." },
                    { figure: "formatos-mesa", alt: "Mãos segurando um celular sobre mesa clara com fones, relógio e café", caption: "É assim que a sua peça será vista: pequena e no meio de outras coisas." },
                ],
            },
            {
                title: "Cuidado com as bordas do story",
                blocks: [
                    { p: "Em cima ficam o nome do perfil e a barra de progresso; embaixo, o campo de resposta. Uma margem de cerca de 250 pixels no topo e na base mantém a mensagem livre. Nos reels, a lateral direita também tem botões." },
                    { p: "Na prática, desenhe no centro. O fundo pode ir até a borda, o texto não." },
                ],
            },
            {
                title: "Quando vai para a gráfica",
                blocks: [
                    { list: [
                        ["Resolução:", "300 dpi no tamanho final. Um cartaz A3 mede 29,7 × 42 cm, o que dá cerca de 3508 × 4961 pixels."],
                        ["Sangria:", "3 mm a mais de cada lado, para o corte não deixar filete branco."],
                        ["Cores:", "a impressão usa CMYK, e tons muito vivos ficam mais apagados. Peça uma prova."],
                        ["Arquivo:", "PDF, de preferência. Pergunte à gráfica se ela tem um perfil próprio."],
                    ] },
                ],
            },
            {
                title: "Adapte, não estique",
                blocks: [
                    { p: "Passar um cartaz para o story não é mudar a largura. É refazer a composição: a foto muda de corte, o título quebra em outro lugar, o rodapé sobe. Comece pelo formato mais apertado, porque crescer é sempre mais fácil do que espremer." },
                ],
            },
        ],
        prompt: "Adapte esta peça para 1080 × 1350, 1080 × 1920 e cartaz A3. Reorganize a composição em cada formato e mantenha o texto longe das bordas do story.",
        related: ["consistencia", "chamada", "foto-produto"],
    },
];

function countWords(value) {
    if (typeof value === "string") return value.split(/\s+/).filter(Boolean).length;
    if (Array.isArray(value)) return value.reduce((total, item) => total + countWords(item), 0);
    if (value && typeof value === "object") return countWords(Object.values(value));
    return 0;
}

/** Todas as matérias, com `minutes` (leitura a ~200 palavras por minuto). */
const allPosts = posts.map((post) => ({
    ...post,
    minutes: Math.max(1, Math.round(countWords([post.summary, post.takeaways, post.sections, post.prompt]) / 200)),
}));

export default allPosts;

export function getPost(id) {
    return allPosts.find((post) => post.id === id) || null;
}

/** Matérias do topo da página: a primeira é a capa. */
export const HIGHLIGHTS = ["makiia-2", "cafeteria", "foto-produto"];

/** Trilha "Sua primeira campanha", na ordem em que vale a pena ler. */
export const TRAIL = [
    { id: "briefing", gain: "Você sai com o pedido escrito." },
    { id: "paleta", gain: "Você escolhe as cores e o papel de cada uma." },
    { id: "tipografia", gain: "Você define as duas fontes da marca." },
    { id: "consistencia", gain: "Você monta três modelos para repetir." },
    { id: "formatos", gain: "Você exporta no tamanho certo para cada canal." },
];

/** Paletas tiradas das próprias fotos (src/assets/vitrine). */
export const PALETTES = [
    { name: "Casquinha", use: "Sorveteria, doces, verão", photo: "gelato-principal", alt: "Bolas de gelato de morango na casquinha", colors: ["#711b18", "#bd4745", "#df686a", "#f3868f", "#b5936b"] },
    { name: "Folha molhada", use: "Plantas, cosméticos, bem-estar", photo: "folhas", alt: "Folhas de monstera molhadas, bem de perto", colors: ["#040e06", "#193e2f", "#285443", "#44786f", "#568b89"] },
    { name: "Âmbar", use: "Casa, velas, artesanato", photo: "vela", alt: "Vela acesa em pote de vidro âmbar", colors: ["#180c0c", "#4e281e", "#a36444", "#d9c7bd", "#e9e6e3"] },
];

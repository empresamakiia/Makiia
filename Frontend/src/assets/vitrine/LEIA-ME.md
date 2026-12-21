# Fotos da vitrine

As peças de exemplo do site (Home, bloco final de chamada e login) usam fotos reais quando elas
existem nesta pasta. Sem a foto, a peça mostra uma ilustração feita em código.

**Como usar:** salve a foto aqui com o nome exato da tabela (pode ser `.jpg`, `.png` ou `.webp`),
rode `npm run dev` e pronto. Não precisa mexer em código.

Regras para todas as fotos:
- **Nenhuma marca real** (sem logos de Nike, Adidas, Starbucks etc.). A marca fictícia é aplicada pelo site.
- Fotos geradas por IA (Gemini, ChatGPT, Midjourney) ou de bancos gratuitos com licença comercial
  (Unsplash, Pexels). Não use fotos do Google Imagens.
- Até ~300 KB cada (use https://squoosh.app para comprimir), formato vertical quando indicado.

| Arquivo | Onde aparece | Formato |
|---|---|---|
| `tenis.jpg` | Story "Black Friday" da Volta Run (carrossel) | horizontal 4:3 |
| `vela.jpg` | Post da Lumi Velas (carrossel e demonstração de Recursos) | vertical 4:5 |
| `produto-estudio.jpg` | Landing page da Studio Aurora (carrossel) | vertical 4:5 |
| `embalagem-cafe.jpg` | Embalagem da Grão & Prosa (carrossel) | vertical 3:4 |
| `graos-cafe.jpg` | Rota "Artesanal" e story "Torra da semana" (Como funciona) | vertical 3:4 |
| `cafe-coado.jpg` | Rota "Minimalista" e post "Coado na hora" (Como funciona) | quadrado 1:1 |
| `gelato-principal.jpg` | Peça principal do bloco "Pronto para criar sua próxima campanha" | vertical (900×1200) |
| `gelato-casquinhas.jpg` | Post "2 por 1" do mesmo bloco | quadrado (800×800) |
| `gelato-mao.jpg` | Post "Novo: coco fresco" do mesmo bloco | quadrado (800×800) |
| `massa.jpg` | Menu da Nonna Lia (carrossel) | horizontal (1080×810) |
| `folhas.jpg` | Fundo dos cartões de visita da Verde Vivo (carrossel) | horizontal (1200×800) |
| `set-estudio.jpg` | Identidade da Aurora Fotografia (carrossel) | vertical, cortada para tirar a marca do frasco |
| `bolo-caramelo.jpg` | Apresentação da Caramella (carrossel) | vertical (800×1000) |
| `cafe-minimalista.jpg` | Cartaz minimalista (seção "Na prática") | vertical (800×1000) |
| `cafe-forte.jpg` | Cartaz de alto contraste ("Na prática") e cartaz do login | vertical (800×1000) |
| `carne-brasa.jpg` | Cartaz do login | vertical (800×1000) |

## Fotos atuais e origem

Todas são do Pexels (licença gratuita, uso comercial liberado, sem crédito obrigatório:
https://www.pexels.com/license/), recortadas no formato da tabela acima.

| Arquivo | Original |
|---|---|
| `tenis.jpg` | https://www.pexels.com/photo/white-and-orange-athletic-shoe-on-abstract-background-40231610/ |
| `vela.jpg` | https://www.pexels.com/photo/a-lighted-candle-in-a-jar-7004680/ |
| `produto-estudio.jpg` | https://www.pexels.com/photo/orange-perfume-bottle-and-box-8166788/ |
| `embalagem-cafe.jpg` | https://www.pexels.com/photo/paper-bag-on-white-background-12039675/ |
| `graos-cafe.jpg` | https://www.pexels.com/photo/burlap-sack-of-coffee-beans-spilling-on-tray-30361023/ |
| `cafe-coado.jpg` | https://www.pexels.com/photo/pour-over-coffee-in-a-glass-beaker-on-sunlit-table-29162366/ |
| `gelato-principal.jpg` | https://www.pexels.com/photo/delicious-strawberry-gelato-on-waffle-cone-29829344/ |
| `gelato-casquinhas.jpg` | https://www.pexels.com/photo/ice-cream-cones-on-pink-background-12018209/ |
| `gelato-mao.jpg` | https://www.pexels.com/photo/person-holding-ice-cream-cone-9227705/ |
| `massa.jpg` | https://www.pexels.com/photo/delicious-italian-pasta-dish-on-rustic-table-31269844/ |
| `folhas.jpg` | https://www.pexels.com/photo/close-up-of-wet-monstera-leaves-8191867/ |
| `set-estudio.jpg` | https://www.pexels.com/photo/studio-setup-for-product-photo-with-driftwood-29538704/ |
| `bolo-caramelo.jpg` | https://www.pexels.com/photo/a-chocolate-cake-with-walnuts-and-caramel-drizzle-5253030/ |
| `cafe-minimalista.jpg` | https://www.pexels.com/photo/white-ceramic-mug-on-white-table-6800937/ |
| `cafe-forte.jpg` | https://www.pexels.com/photo/minimalist-coffee-cup-with-shadow-on-sunlit-table-41326146/ |
| `carne-brasa.jpg` | https://www.pexels.com/photo/juicy-steak-grilling-on-open-flame-bbq-31587903/ |

O texto sobre a `vela.jpg` é creme porque a foto é escura. Se trocar por uma foto clara, ajuste a cor
em `HeroShowcase.css` e `ProductDemo.css` (procure por "foto real" / "fotos reais").

## Prompts para gerar as fotos

Copie e cole num gerador de imagem. Estão em inglês porque os geradores entendem melhor.

**tenis.jpg**
> Professional product photography of a modern running sneaker, side profile, white and light grey knit upper with a coral orange sole, no logos, no brand marks, no text, floating slightly above a dark charcoal background with a soft warm orange glow behind it, studio lighting, sharp focus, high detail, commercial e-commerce style, 4:3

**vela.jpg**
> Professional product photography of an artisanal scented candle in a dark amber glass jar with a blank cream label, lit flame, on a warm beige linen surface, soft natural window light, cozy minimalist styling with a few dried flowers, shallow depth of field, no text, no logos, empty space in the upper left, 4:5 vertical

**produto-estudio.jpg**
> Studio product photo of an elegant dark glass perfume bottle with a gold cap standing on a round terracotta podium, peach and soft orange gradient background with a warm sun-like light circle behind, minimal still life, soft shadows, no text, no logos, 4:5 vertical

**embalagem-cafe.jpg**
> Product photography of a kraft paper stand-up coffee bag with a plain cream label, front view, standing on a light wooden table with scattered roasted coffee beans, warm soft light, neutral beige background, no text, no logos, empty bottom area, 3:4 vertical

**graos-cafe.jpg**
> Close-up of freshly roasted coffee beans pouring into a burlap sack, dark moody warm light, rich brown tones, shallow depth of field, no text, 3:4 vertical

**cafe-coado.jpg**
> Pour-over coffee being brewed with a ceramic dripper and glass server on a light marble counter, steam rising, bright minimalist cafe atmosphere, soft morning light, no text, no logos, 1:1 square

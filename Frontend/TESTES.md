# Testes do chat e responsividade (Sprint 3)

## Testes automatizados

Rodar dentro de `Frontend`:

```bash
npm test            # roda todos uma vez
npm run test:watch  # roda de novo a cada alteração
```

Ferramentas: Vitest + Testing Library, num navegador simulado (jsdom). Nenhum teste chama a API de verdade.

| Arquivo | O que cobre |
|---|---|
| `src/pages/Chat/conversationGroups.test.js` | Ordem das conversas e grupos Hoje / Ontem / 7 dias / 30 dias / Mais antigas |
| `src/pages/Chat/ConversationList.test.jsx` | Lista de conversas: abrir, buscar, renomear (Enter salva, Esc cancela, título vazio não salva), excluir com confirmação |
| `src/pages/Chat/AiPicker.test.jsx` | Seletor de IAs: escolher, IA indisponível desativada, busca, filtro por categoria, Esc, carregando, erro com "Tentar novamente", modo prévia sem login |
| `src/services/aiChat.test.js` | Rota `POST /conversas/{id}/gerar`: corpo enviado, resposta, erros 401 / 422 / 429 / 503 (RN07), sem conexão, formato inesperado, cancelamento |
| `src/services/aiModels.test.js` | `GET /ia/modelos`: conversão dos dados, categorias, escolha da IA padrão, IA salva no navegador, erros |

## Teste de ponta a ponta (manual, com a API local)

Feito com o back-end rodando localmente e o banco populado por `python -m app.seed_ferramentas_ia`.

| Cenário | Resultado esperado |
|---|---|
| Abrir o seletor de IAs logado | Lista as IAs ativas do banco (16 no seed) |
| Escolher outra IA | Aviso "X vai responder às próximas mensagens."; a escolha continua após recarregar |
| Enviar mensagem | A mensagem é salva; "Makiia está pensando..." aparece; a rota `/gerar` recebe `{ conteudo, modelo }` |
| IA indisponível (hoje a rota responde 503) | Caixa "Não foi possível responder." com a mensagem do servidor e "Tentar novamente" |
| Resposta da IA | Aparece como mensagem do assistente, com quebras de linha |
| Recarregar com `?c=<id>` | A conversa e o histórico reabrem |
| Trocar de conversa enquanto a IA responde | A resposta não aparece na conversa errada |
| Nova conversa a partir de um projeto | A conversa é criada com o `id_projeto` |

## Responsividade

Conferido em 360 × 740 (celular), 768 × 1024 (tablet) e 1280 × 800 (notebook), nas telas
`/chat` (vazio e com conversa), `/projetos` e `/projetos/novo`.

- Nenhuma tela rola para os lados. A fileira de sugestões do chat rola na horizontal de propósito.
- Celular: menu lateral em gaveta, seletor de IAs como gaveta que sobe do rodapé, botões de
  renomear/excluir sempre visíveis (não há "passar o mouse").
- Corrigido: em `/projetos/novo`, os botões de rádio escondidos da "Situação" criavam rolagem lateral
  no celular e no tablet.

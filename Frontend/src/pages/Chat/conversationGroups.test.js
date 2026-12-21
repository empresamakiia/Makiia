import { describe, expect, it } from "vitest";
import { groupConversations, sortByRecent } from "./conversationGroups";

const agora = new Date("2026-12-19T15:00:00");
const diasAtras = (n) => new Date(agora.getTime() - n * 24 * 60 * 60 * 1000).toISOString();
const conversa = (id, data) => ({ id_conversa: id, titulo: `Conversa ${id}`, data_atualizacao: data });

describe("conversationGroups", () => {
  it("ordena da mais recente para a mais antiga", () => {
    const lista = [conversa(1, diasAtras(3)), conversa(2, diasAtras(0)), conversa(3, diasAtras(1))];
    expect(sortByRecent(lista).map(c => c.id_conversa)).toEqual([2, 3, 1]);
  });

  it("não altera a lista original", () => {
    const lista = [conversa(1, diasAtras(3)), conversa(2, diasAtras(0))];
    sortByRecent(lista);
    expect(lista.map(c => c.id_conversa)).toEqual([1, 2]);
  });

  it("agrupa em Hoje, Ontem, 7 dias, 30 dias e Mais antigas", () => {
    const lista = [
      conversa(1, diasAtras(0)),
      conversa(2, diasAtras(1)),
      conversa(3, diasAtras(4)),
      conversa(4, diasAtras(20)),
      conversa(5, diasAtras(90)),
    ];
    const grupos = groupConversations(lista, agora);
    expect(grupos.map(g => g.label)).toEqual(["Hoje", "Ontem", "Últimos 7 dias", "Últimos 30 dias", "Mais antigas"]);
    expect(grupos.map(g => g.items.map(c => c.id_conversa))).toEqual([[1], [2], [3], [4], [5]]);
  });

  it("omite grupos vazios", () => {
    const grupos = groupConversations([conversa(1, diasAtras(0)), conversa(2, diasAtras(0))], agora);
    expect(grupos).toHaveLength(1);
    expect(grupos[0]).toMatchObject({ label: "Hoje" });
  });

  it("manda datas inválidas para Mais antigas", () => {
    const grupos = groupConversations([conversa(1, "data-quebrada")], agora);
    expect(grupos[0].label).toBe("Mais antigas");
  });
});

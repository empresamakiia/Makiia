import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ConversationList from "./ConversationList";

const hoje = new Date().toISOString();
const conversas = [
    { id_conversa: 1, titulo: "Posts de lançamento", data_atualizacao: hoje },
    { id_conversa: 2, titulo: "Paleta da marca", data_atualizacao: hoje },
];

function renderLista(props = {}) {
    const handlers = {
        onOpen: vi.fn(),
        onRename: vi.fn().mockResolvedValue(undefined),
        onDelete: vi.fn().mockResolvedValue(undefined),
    };
    render(<ConversationList conversations={conversas} activeId={2} loggedIn {...handlers} {...props} />);
    return handlers;
}

describe("ConversationList", () => {
    it("pede login quando não há sessão", () => {
        renderLista({ loggedIn: false });
        expect(screen.getByText(/Entre na sua conta/)).toBeInTheDocument();
    });

    it("mostra as conversas agrupadas e destaca a aberta", () => {
        renderLista();
        const hojeGrupo = screen.getByRole("region", { name: "Hoje" });
        expect(within(hojeGrupo).getAllByRole("listitem")).toHaveLength(2);
        expect(screen.getByRole("button", { name: "Paleta da marca" })).toHaveAttribute("aria-current", "page");
    });

    it("abre a conversa ao clicar", async () => {
        const { onOpen } = renderLista();
        await userEvent.click(screen.getByRole("button", { name: "Posts de lançamento" }));
        expect(onOpen).toHaveBeenCalledWith(1);
    });

    it("filtra pela busca", () => {
        renderLista({ search: "paleta" });
        expect(screen.queryByRole("button", { name: "Posts de lançamento" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Paleta da marca" })).toBeInTheDocument();
    });

    it("mostra aviso quando a busca não encontra nada", () => {
        renderLista({ search: "inexistente" });
        expect(screen.getByText(/Nenhuma conversa encontrada/)).toBeInTheDocument();
    });

    it("mostra o texto de lista vazia", () => {
        renderLista({ conversations: [], emptyText: "Este projeto ainda não tem conversas." });
        expect(screen.getByText("Este projeto ainda não tem conversas.")).toBeInTheDocument();
    });

    it("renomeia com Enter", async () => {
        const { onRename } = renderLista();
        await userEvent.click(screen.getByRole("button", { name: "Renomear Posts de lançamento" }));
        const campo = screen.getByRole("textbox", { name: "Novo título da conversa" });
        await userEvent.clear(campo);
        await userEvent.type(campo, "Campanha de março{Enter}");
        expect(onRename).toHaveBeenCalledWith(conversas[0], "Campanha de março");
    });

    it("Esc cancela a edição sem salvar", async () => {
        const { onRename } = renderLista();
        await userEvent.click(screen.getByRole("button", { name: "Renomear Posts de lançamento" }));
        await userEvent.type(screen.getByRole("textbox"), " editado{Escape}");
        expect(onRename).not.toHaveBeenCalled();
        expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    });

    it("título vazio não é salvo", async () => {
        const { onRename } = renderLista();
        await userEvent.click(screen.getByRole("button", { name: "Renomear Posts de lançamento" }));
        await userEvent.clear(screen.getByRole("textbox"));
        await userEvent.keyboard("{Enter}");
        expect(onRename).not.toHaveBeenCalled();
    });

    it("exclui só depois de confirmar", async () => {
        const { onDelete } = renderLista();
        await userEvent.click(screen.getByRole("button", { name: "Excluir Paleta da marca" }));
        expect(onDelete).not.toHaveBeenCalled();
        const confirmacao = screen.getByRole("alertdialog", { name: "Confirmar exclusão" });
        await userEvent.click(within(confirmacao).getByRole("button", { name: "Excluir" }));
        expect(onDelete).toHaveBeenCalledWith(conversas[1]);
    });

    it("cancelar a exclusão mantém a conversa", async () => {
        const { onDelete } = renderLista();
        await userEvent.click(screen.getByRole("button", { name: "Excluir Paleta da marca" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        expect(onDelete).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "Paleta da marca" })).toBeInTheDocument();
    });
});

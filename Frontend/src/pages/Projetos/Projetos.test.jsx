import { configure, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Chat from "../Chat/Chat";
import Projetos from "./Projetos";

// Com a suíte inteira rodando junta, estas telas demoram mais que o limite padrão.
vi.setConfig({ testTimeout: 20000 });
configure({ asyncUtilTimeout: 5000 });

const agora = new Date().toISOString();
const projetos = [
    { id_projeto: 1, nome: "Campanha de Natal", status: "ativo", data_atualizacao: agora },
    { id_projeto: 2, nome: "Padaria Aurora", status: "pausado", data_atualizacao: agora },
];
const conversas = [
    { id_conversa: 9, titulo: "Post de Natal", id_projeto: 1, data_atualizacao: agora },
    { id_conversa: 8, titulo: "Conversa solta", id_projeto: null, data_atualizacao: agora },
];

describe("Projetos (lista)", () => {
    it("só exclui depois de confirmar e mantém a confirmação se falhar", async () => {
        const onDelete = vi.fn().mockRejectedValue(new Error("falhou"));
        render(<Projetos projects={projetos} conversations={conversas} status="ready" onDelete={onDelete} />);
        await userEvent.click(screen.getByRole("button", { name: "Excluir Padaria Aurora" }));
        expect(onDelete).not.toHaveBeenCalled();
        const dialogo = screen.getByRole("alertdialog");
        await userEvent.click(within(dialogo).getByRole("button", { name: "Excluir projeto" }));
        expect(onDelete).toHaveBeenCalledWith(projetos[1]);
        expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    });
});

describe("Projetos dentro do chat", () => {
    const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

    beforeEach(() => {
        localStorage.setItem("makiia.session", JSON.stringify({ token: "t", usuario: { nome: "Ana" } }));
        Element.prototype.scrollIntoView = vi.fn();
        vi.stubGlobal("fetch", vi.fn(async (endereco, opcoes = {}) => {
            const { pathname } = new URL(endereco);
            if (pathname === "/projetos/" && opcoes.method === "POST")
                return json({ id_projeto: 3, data_atualizacao: agora, ...JSON.parse(opcoes.body) }, 201);
            if (pathname === "/projetos/") return json(projetos);
            if (pathname === "/auth/me") return json({ nome: "Ana" });
            if (pathname === "/conversas/8" || pathname === "/conversas/9")
                return json({ ...conversas.find(c => pathname.endsWith(c.id_conversa)), mensagens: [] });
            if (pathname.startsWith("/conversas")) return json(conversas);
            return json([]);
        }));
    });

    function abrir(url) {
        window.history.replaceState(null, "", url);
        render(
            <BrowserRouter>
                <Routes>
                    <Route element={<Chat />}>
                        <Route path="/chat" />
                        <Route path="/projetos" />
                        <Route path="/projetos/novo" />
                        <Route path="/projetos/:id/editar" />
                    </Route>
                    <Route path="/login" element={<p>tela de login</p>} />
                </Routes>
            </BrowserRouter>,
        );
    }

    it("o botão da barra lateral mostra a lista sem sair do chat", async () => {
        abrir("/chat");
        await userEvent.click(await screen.findByRole("button", { name: "Projetos 2" }));
        expect(await screen.findByRole("textbox", { name: "Buscar projetos" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Nova conversa" })).toBeInTheDocument();
        expect(window.location.pathname).toBe("/projetos");
    });

    it("clicar em um projeto abre o chat nele, com uma conversa nova", async () => {
        abrir("/projetos?c=8");
        await screen.findByRole("textbox", { name: "Buscar projetos" });
        const cartao = screen.getAllByRole("button", { name: "Campanha de Natal" }).find(b => b.className === "pj-card-open");
        await userEvent.click(cartao);
        await waitFor(() => expect(window.location.pathname + window.location.search).toBe("/chat?projeto=1"));
        expect(await screen.findByText("Projeto: Campanha de Natal")).toBeInTheDocument();
        expect(screen.getByText("Post de Natal")).toBeInTheDocument();
        expect(screen.queryByText("Conversa solta")).not.toBeInTheDocument();
    });

    it("criar um projeto exige nome e já abre o chat nele", async () => {
        abrir("/projetos/novo");
        const criar = (await screen.findAllByRole("button", { name: "Criar projeto" })).find(b => b.type === "submit");
        await userEvent.click(criar);
        expect(screen.getByText("Informe o nome do projeto.")).toBeInTheDocument();
        await userEvent.type(screen.getByLabelText(/Nome do projeto/), "Verão");
        await userEvent.click(criar);
        await waitFor(() => expect(window.location.pathname + window.location.search).toBe("/chat?projeto=3"));
        expect(await screen.findByText("Projeto: Verão")).toBeInTheDocument();
    });

    it("sem sessão, /projetos leva ao login", async () => {
        localStorage.clear();
        abrir("/projetos");
        expect(await screen.findByText("tela de login")).toBeInTheDocument();
    });

    it("a barra lateral recolhe e volta", async () => {
        abrir("/chat");
        const shell = document.querySelector(".mk-shell");
        await userEvent.click(screen.getByRole("button", { name: "Recolher barra lateral" }));
        expect(shell).toHaveClass("side-closed");
        await userEvent.click(screen.getByRole("button", { name: "Abrir barra lateral" }));
        expect(shell).not.toHaveClass("side-closed");
    });
});

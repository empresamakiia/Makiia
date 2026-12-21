import { configure, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Blog from "./Blog";
import BlogPost from "./BlogPost";
import { blogPhoto } from "./photos";
import posts, { CATEGORIES, getPost, HIGHLIGHTS, PALETTES, TRAIL } from "./posts";

// Com a suíte inteira rodando junta, estas telas demoram mais que o limite padrão.
vi.setConfig({ testTimeout: 20000 });
configure({ asyncUtilTimeout: 5000 });

// Fundo animado e navbar usam canvas, que não existe no jsdom.
vi.mock("../Home/Main.js", () => ({ default: () => () => {} }));

describe("matérias", () => {
    it("têm endereço único, tema válido e todas as fotos e sugestões existem", () => {
        expect(new Set(posts.map((post) => post.id)).size).toBe(posts.length);
        for (const id of [...HIGHLIGHTS, ...TRAIL.map((step) => step.id)]) expect(getPost(id), id).toBeTruthy();
        for (const palette of PALETTES) expect(blogPhoto(palette.photo), palette.photo).toBeTruthy();
        for (const post of posts) {
            expect(CATEGORIES, post.id).toContain(post.category);
            for (const id of post.related) expect(getPost(id), `${post.id} sugere ${id}`).toBeTruthy();
            const blocks = post.sections.flatMap((section) => section.blocks);
            const photos = [post.cover, ...blocks.flatMap((b) => b.figure || (b.figures || []).map((f) => f.photo))];
            for (const name of photos.filter(Boolean)) expect(blogPhoto(name), `${post.id}: foto ${name}`).toBeTruthy();
        }
    });
});

describe("página do Blog", () => {
    it("filtra por tema e busca sem depender de acento", async () => {
        render(<Blog />);
        await userEvent.click(screen.getByRole("button", { name: /^Branding/ }));
        expect(screen.getByText("3 matérias encontradas")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: /^Todos/ }));
        await userEvent.type(screen.getByRole("searchbox"), "licao inexistente");
        expect(screen.getByText(/Nenhuma matéria sobre/)).toBeInTheDocument();
        await userEvent.clear(screen.getByRole("searchbox"));
        await userEvent.type(screen.getByRole("searchbox"), "raciocinio");
        expect(screen.getByText("1 matéria encontrada")).toBeInTheDocument();
    });

    it("mostra o restante da lista ao pedir mais", async () => {
        render(<Blog />);
        const more = screen.getByRole("button", { name: "Mostrar mais 5" });
        await userEvent.click(more);
        expect(more).not.toBeInTheDocument();
    });
});

describe("página da matéria", () => {
    const open = (url) => render(
        <MemoryRouter initialEntries={[url]}>
            <Routes><Route path="/blog/:id" element={<BlogPost />} /></Routes>
        </MemoryRouter>,
    );

    it.each(posts.map((post) => [post.id, post]))("abre /blog/%s", (id, post) => {
        open(`/blog/${id}`);
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(post.title);
        for (const section of post.sections) {
            expect(screen.getByRole("heading", { name: section.title })).toBeInTheDocument();
        }
    });

    it("avisa quando a matéria não existe", () => {
        open("/blog/nao-existe");
        expect(screen.getByText("Não encontramos esta matéria")).toBeInTheDocument();
    });
});

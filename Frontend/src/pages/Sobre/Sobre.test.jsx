import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Sobre from "./Sobre";

// Fundo animado e navbar usam canvas, que não existe no jsdom.
vi.mock("../Home/Main.js", () => ({ default: () => () => {} }));

describe("página Sobre", () => {
    beforeEach(() => { render(<Sobre />); });

    it("usa só fotos próprias, sem repetir nenhuma", () => {
        const photos = [
            ...[...document.querySelectorAll("main img")].map((img) => img.getAttribute("src")),
            ...[...document.querySelectorAll("main image")].map((image) => image.getAttribute("href")),
        ];
        expect(photos.length).toBeGreaterThan(20);
        for (const src of photos) expect(src).toContain("/assets/sobre/");
        expect(new Set(photos).size).toBe(photos.length);
    });

    it("apresenta a MAKIIA como ferramenta, sem falar em IA", () => {
        expect(document.querySelector("main").textContent).not.toMatch(/\bIA\b|inteligência artificial/i);
    });

    it("troca o formato da peça", async () => {
        await userEvent.click(screen.getByRole("button", { name: "Banner" }));
        expect(screen.getByRole("button", { name: "Banner" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByText("1920 × 1080 px")).toBeInTheDocument();
    });

    it("destaca no briefing a parte ligada à dica escolhida", async () => {
        await userEvent.click(screen.getByRole("button", { name: /^Descreva o clima/ }));
        expect(screen.getByText(/Algo leve, com cores quentes/)).toHaveClass("is-active");
    });

    it("abre o painel do público escolhido", async () => {
        const panel = screen.getByRole("button", { name: /^Pequenos negócios/ });
        await userEvent.click(panel);
        expect(panel).toHaveAttribute("aria-expanded", "true");
    });
});

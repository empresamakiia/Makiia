import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import AiPicker from "./AiPicker";

const modelos = [
    { id: "gemini", name: "Google Gemini", category: "Texto", description: "Textos e campanhas", provider: "Google", available: true },
    { id: "deepseek", name: "DeepSeek", category: "Texto", description: "Copywriting", provider: "DeepSeek", available: true },
    { id: "flux", name: "FLUX", category: "Imagem", description: "Imagens", provider: "BFL", available: true },
    { id: "wan", name: "Wan", category: "Vídeo", description: "Vídeo", provider: "Alibaba", available: false },
];

// Envolve o AiPicker com o estado de aberto/fechado, como faz o Chat.jsx.
function Picker(props) {
    const [open, setOpen] = useState(props.startOpen ?? true);
    return <AiPicker selectedId="gemini" open={open} onOpenChange={setOpen} onSelect={() => { }} models={modelos} {...props} />;
}

describe("AiPicker", () => {
    it("mostra a IA escolhida no botão", () => {
        render(<Picker startOpen={false} />);
        expect(screen.getByRole("button", { name: /IA selecionada: Google Gemini/ })).toBeInTheDocument();
    });

    it("abre o catálogo com as IAs disponíveis", async () => {
        render(<Picker startOpen={false} />);
        await userEvent.click(screen.getByRole("button", { name: /Abrir catálogo/ }));
        expect(screen.getByRole("dialog", { name: /Catálogo/ })).toBeInTheDocument();
        expect(screen.getByText("3 IAs disponíveis")).toBeInTheDocument();
    });

    it("escolher uma IA chama onSelect e fecha o catálogo", async () => {
        const onSelect = vi.fn();
        render(<Picker onSelect={onSelect} />);
        await userEvent.click(screen.getByRole("button", { name: /DeepSeek/ }));
        expect(onSelect).toHaveBeenCalledWith(modelos[1]);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("IA indisponível aparece desativada", () => {
        render(<Picker />);
        expect(screen.getByRole("button", { name: /Wan/ })).toBeDisabled();
        expect(screen.getByText("Indisponível no momento")).toBeInTheDocument();
    });

    it("busca por nome ou uso", async () => {
        render(<Picker />);
        await userEvent.type(screen.getByPlaceholderText(/Buscar por nome/), "imagens");
        expect(screen.getByRole("button", { name: /FLUX/ })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /DeepSeek/ })).not.toBeInTheDocument();
    });

    it("filtra por categoria", async () => {
        render(<Picker />);
        await userEvent.click(screen.getByRole("button", { name: /^Imagem/ }));
        expect(screen.getByRole("button", { name: /FLUX/ })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Google Gemini Textos/ })).not.toBeInTheDocument();
    });

    it("Esc fecha o catálogo", async () => {
        render(<Picker />);
        await userEvent.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("mostra o carregamento", () => {
        render(<Picker models={[]} status="loading" selectedId={null} />);
        expect(screen.getByLabelText("Carregando IAs")).toBeInTheDocument();
        expect(screen.getAllByText(/Carregando IAs/).length).toBeGreaterThan(0);
    });

    it("em caso de erro, permite tentar de novo", async () => {
        const onRetry = vi.fn();
        render(<Picker models={[]} status="error" onRetry={onRetry} />);
        expect(screen.getByRole("alert")).toHaveTextContent("Não foi possível carregar a lista de IAs.");
        await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
        expect(onRetry).toHaveBeenCalled();
    });

    it("sem sessão, avisa que é uma prévia", () => {
        render(<Picker demo />);
        expect(screen.getByText(/prévia \(entre para usar\)/)).toBeInTheDocument();
    });
});

import { act, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AssistantText, StreamingText } from "./AssistantText";
import { closeMarkdown } from "./closeMarkdown";

const RESPOSTA = `Boa noite!

**Michael Jackson** (1958–2009) foi o **"Rei do Pop"**.

### Principais pontos

1. **Início com os Jackson 5:** grupo *The Jackson 5*, da Motown.
2. **Carreira Solo e o Álbum *Thriller*:** lançou o ***Thriller***, em 1982.

* **Dança:** o \`moonwalk\`
- item com *ênfase* e **negrito**`;

afterEach(() => vi.useRealTimers());

describe("AssistantText", () => {
  it("mostra a formatação em vez dos asteriscos", () => {
    const { container } = render(<AssistantText text={RESPOSTA} />);
    expect(container).not.toHaveTextContent("*");
    expect(container).not.toHaveTextContent("#");
    expect(screen.getByText("Michael Jackson").tagName).toBe("STRONG");
    expect(screen.getByRole("heading", { name: "Principais pontos" })).toBeInTheDocument();
    expect(container.querySelectorAll("ol > li")).toHaveLength(2);
  });

  it("não executa HTML, não carrega imagens e abre links em outra aba", () => {
    const { container } = render(
      <AssistantText text={'<img src=x onerror=alert(1)> ![foto](https://exemplo.com/a.png) [site](https://exemplo.com) [ruim](javascript:alert(1))'} />,
    );
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link", { name: "site" })).toHaveAttribute("target", "_blank");
    expect(screen.getByText("ruim").getAttribute("href")).not.toMatch(/javascript/);
  });

  it("enquanto o texto chega, nenhum asterisco aparece solto", () => {
    const comProblema = [];
    for (let fim = 1; fim <= RESPOSTA.length; fim++) {
      const html = renderToStaticMarkup(<AssistantText text={closeMarkdown(RESPOSTA.slice(0, fim))} />);
      if (/[*`]/.test(html)) comProblema.push(RESPOSTA.slice(Math.max(0, fim - 25), fim));
    }
    expect(comProblema).toEqual([]);
  });

  it("não mexe em texto completo nem em bloco de código aberto", () => {
    expect(closeMarkdown("**ok** e *certo*")).toBe("**ok** e *certo*");
    expect(closeMarkdown("```js\na ** b")).toBe("```js\na ** b");
  });
});

describe("StreamingText", () => {
  it("revela o texto aos poucos e termina completo", () => {
    vi.useFakeTimers();
    const texto = "palavra ".repeat(40).trim();
    const { container, rerender } = render(<StreamingText text={texto} done={false} />);
    act(() => vi.advanceTimersByTime(100));
    const parcial = container.textContent.length;
    expect(parcial).toBeGreaterThan(0);
    expect(parcial).toBeLessThan(texto.length);

    rerender(<StreamingText text={`${texto} **fim**`} done />);
    act(() => vi.advanceTimersByTime(5000));
    expect(container).toHaveTextContent(`${texto} fim`);
    expect(container.querySelector(".mk-md")).toHaveAttribute("aria-busy", "false");
  });
});

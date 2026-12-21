"""Montagem do contexto de marca enviado ao provedor.

Duas partes: um bloco de sistema com a identidade visual e a mensagem do
usuário. Textos longos são cortados para não consumir tokens sem necessidade.
"""

LIMITE_DESCRICAO = 800


def _nome_do_projeto(projeto) -> str | None:
    # O campo pode ser `nome` ou `titulo`; cobre os dois sem quebrar.
    return getattr(projeto, "nome", None) or getattr(projeto, "titulo", None)


def _bloco_brand_kit(brand_kit) -> str | None:
    if brand_kit is None:
        return None

    linhas = ["IDENTIDADE VISUAL DA MARCA"]
    linhas.append(f"Nome do kit: {brand_kit.nome}")
    linhas.append(f"Cor primária: {brand_kit.cor_primaria}")
    if brand_kit.cor_secundaria:
        linhas.append(f"Cor secundária: {brand_kit.cor_secundaria}")
    if brand_kit.fonte_titulo:
        linhas.append(f"Fonte de título: {brand_kit.fonte_titulo}")
    if brand_kit.fonte_corpo:
        linhas.append(f"Fonte de corpo: {brand_kit.fonte_corpo}")
    if brand_kit.descricao:
        descricao = brand_kit.descricao.strip()
        if len(descricao) > LIMITE_DESCRICAO:
            descricao = descricao[:LIMITE_DESCRICAO].rstrip() + "..."
        linhas.append(f"Descrição da marca: {descricao}")
    return "\n".join(linhas)


def montar_prompt_sistema(conversa, brand_kit, projeto) -> str | None:
    """Devolve o bloco de contexto, ou None quando não há nada a injetar."""
    blocos = []

    if projeto is not None:
        nome = _nome_do_projeto(projeto)
        if nome:
            blocos.append(f"PROJETO\nNome do projeto: {nome}")

    bloco_kit = _bloco_brand_kit(brand_kit)
    if bloco_kit:
        blocos.append(bloco_kit)

    if not blocos:
        return None

    blocos.append(
        "Gere o conteúdo respeitando essa identidade visual. "
        "Não descreva as cores e as fontes no texto: apenas use o tom coerente com elas."
    )
    return "\n\n".join(blocos)
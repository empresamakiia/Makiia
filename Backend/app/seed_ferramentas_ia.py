"""Popula ferramentas_ia com o catálogo do seletor de IA do front.

Rodar:  python -m app.seed_ferramentas_ia
Idempotente: usa identificador_externo como chave, não duplica ao rodar de novo.
Só as IAs de EM_USO ficam ativas (aparecem no seletor). Para ligar ou desligar
uma IA, mude EM_USO e rode de novo.
"""

from app.database.session import SessionLocal
from app.models.ferramentas_ia import FerramentaIA

# IAs que o backend sabe chamar (app/services/ia_provider.py).
EM_USO = {"gemini", "deepseek", "groq"}

# tipo_servico PRECISA ser exatamente uma destas cinco chaves, com acento:
# o AiPicker faz CATEGORY_META[category].tone sem optional chaining.
CATALOGO = [
    # (identificador_externo, nome, provedor, tipo_servico)
    ("gemini", "Google Gemini", "Google", "Texto"),
    ("deepseek", "DeepSeek", "DeepSeek", "Texto"),
    ("qwen", "Qwen", "Alibaba", "Texto"),
    ("groq", "Groq", "Groq", "Texto"),
    ("flux", "FLUX", "Black Forest Labs", "Imagem"),
    ("ideogram", "Ideogram", "Ideogram", "Imagem"),
    ("stable-diffusion", "Stable Diffusion", "Stability AI", "Imagem"),
    ("kling-ai", "Kling AI", "Kuaishou", "Vídeo"),
    ("hailuo-ai", "Hailuo AI", "MiniMax", "Vídeo"),
    ("seedance", "SeeDance", "ByteDance", "Vídeo"),
    ("wan", "Wan", "Alibaba", "Vídeo"),
    ("elevenlabs", "ElevenLabs", "ElevenLabs", "Áudio"),
    ("sarvam-ai", "Sarvam AI", "Sarvam", "Áudio"),
    ("capcut", "CapCut", "ByteDance", "Edição"),
    ("canva-ia", "Canva IA", "Canva", "Edição"),
    ("remotion", "Remotion", "Remotion", "Edição"),
]


def main() -> None:
    db = SessionLocal()
    criadas = 0
    atualizadas = 0
    try:
        for identificador, nome, provedor, tipo in CATALOGO:
            existe = (
                db.query(FerramentaIA)
                .filter(FerramentaIA.identificador_externo == identificador)
                .first()
            )
            ativa = identificador in EM_USO
            if existe:
                if existe.ativa != ativa:
                    existe.ativa = ativa
                    atualizadas += 1
                continue
            db.add(
                FerramentaIA(
                    nome=nome,
                    provedor=provedor,
                    tipo_servico=tipo,
                    ativa=ativa,
                    identificador_externo=identificador,
                )
            )
            criadas += 1
        db.commit()
        ativas = db.query(FerramentaIA).filter(FerramentaIA.ativa.is_(True)).count()
        print(
            f"Inseridas: {criadas} | Atualizadas: {atualizadas} | "
            f"Ativas no seletor: {ativas}"
        )
    finally:
        db.close()


if __name__ == "__main__":
    main()
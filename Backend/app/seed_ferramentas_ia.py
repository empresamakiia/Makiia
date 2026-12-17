"""Popula ferramentas_ia com o catálogo do seletor de IA do front.

Rodar uma vez:  python -m app.seed_ferramentas_ia
Idempotente: usa identificador_externo como chave, não duplica ao rodar de novo.
"""

from app.database.session import SessionLocal
from app.models.ferramentas_ia import FerramentaIA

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
    try:
        for identificador, nome, provedor, tipo in CATALOGO:
            existe = (
                db.query(FerramentaIA)
                .filter(FerramentaIA.identificador_externo == identificador)
                .first()
            )
            if existe:
                continue
            db.add(
                FerramentaIA(
                    nome=nome,
                    provedor=provedor,
                    tipo_servico=tipo,
                    ativa=True,
                    identificador_externo=identificador,
                )
            )
            criadas += 1
        db.commit()
        total = db.query(FerramentaIA).count()
        print(f"Inseridas: {criadas} | Total na tabela: {total}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
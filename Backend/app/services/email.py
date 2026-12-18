"""Envio de e-mails por SMTP (configurado pelas variáveis SMTP_* do .env)."""

import logging
import smtplib
import ssl
from email.message import EmailMessage

from app.config import settings
from app.services.token import TEMPO_EXPIRACAO_RECUPERACAO_MINUTOS

logger = logging.getLogger("uvicorn.error")

TEMPO_LIMITE_SEGUNDOS = 15


def _enviar(mensagem: EmailMessage) -> None:
    contexto = ssl.create_default_context()
    if settings.SMTP_PORT == 465:  # TLS desde o início da conexão
        servidor = smtplib.SMTP_SSL(
            settings.SMTP_HOST,
            settings.SMTP_PORT,
            timeout=TEMPO_LIMITE_SEGUNDOS,
            context=contexto,
        )
    else:  # 587: começa sem TLS e muda para TLS antes de enviar a senha
        servidor = smtplib.SMTP(
            settings.SMTP_HOST, settings.SMTP_PORT, timeout=TEMPO_LIMITE_SEGUNDOS
        )
    with servidor:
        if settings.SMTP_PORT != 465:
            servidor.starttls(context=contexto)
        servidor.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
        servidor.send_message(mensagem)


def enviar_codigo_recuperacao(destinatario: str, codigo: str) -> None:
    """Envia o código de recuperação para o e-mail da pessoa.

    Roda depois da resposta da API, então uma falha vai para o log em vez de
    chegar ao cliente. O código só aparece no console com DEBUG ligado e SMTP
    não configurado.
    """
    if not settings.SMTP_HOST:
        if settings.DEBUG:
            print("\n" + "=" * 60)
            print("E-MAIL DE RECUPERAÇÃO (simulado) para:", destinatario)
            print("Token:", codigo)
            print("=" * 60 + "\n")
        else:
            logger.error("E-mail de recuperação não enviado: configure SMTP_HOST")
        return

    try:
        mensagem = EmailMessage()
        mensagem["Subject"] = "Seu código para redefinir a senha da MAKIIA"
        mensagem["From"] = settings.SMTP_FROM or settings.SMTP_USER
        mensagem["To"] = destinatario
        mensagem.set_content(
            "Olá!\n\n"
            "Recebemos um pedido para redefinir a senha da sua conta na MAKIIA.\n"
            "Copie o código abaixo e cole na tela de recuperação:\n\n"
            f"{codigo}\n\n"
            f"Ele vale por {TEMPO_EXPIRACAO_RECUPERACAO_MINUTOS} minutos e só pode ser usado uma vez.\n\n"
            "Se não foi você que pediu, ignore este e-mail: sua senha continua a mesma.\n\n"
            "Equipe MAKIIA\n"
        )
        _enviar(mensagem)
    except (OSError, smtplib.SMTPException, ValueError) as erro:
        # Só o tipo do erro: a mensagem completa pode trazer dados da pessoa
        logger.error("Falha ao enviar e-mail de recuperação: %s", type(erro).__name__)

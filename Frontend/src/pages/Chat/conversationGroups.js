// Agrupa as conversas por data da última atividade, como nos apps de chat:
// Hoje, Ontem, Últimos 7 dias, Últimos 30 dias e Mais antigas.

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date) {
    const copy = new Date(date);
    copy.setHours(0, 0, 0, 0);
    return copy;
}

function groupLabel(dateValue, today) {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return "Mais antigas";
    const days = Math.round((today - startOfDay(date)) / DAY_MS);
    if (days <= 0) return "Hoje";
    if (days === 1) return "Ontem";
    if (days < 7) return "Últimos 7 dias";
    if (days < 30) return "Últimos 30 dias";
    return "Mais antigas";
}

const ORDER = ["Hoje", "Ontem", "Últimos 7 dias", "Últimos 30 dias", "Mais antigas"];

/** Ordena da mais recente para a mais antiga. */
export function sortByRecent(conversations) {
    return [...conversations].sort(
        (a, b) => new Date(b.data_atualizacao) - new Date(a.data_atualizacao),
    );
}

/** Devolve [{ label, items }] só com os grupos que têm conversas. */
export function groupConversations(conversations, now = new Date()) {
    const today = startOfDay(now);
    const groups = new Map(ORDER.map(label => [label, []]));
    for (const conversa of sortByRecent(conversations)) {
        groups.get(groupLabel(conversa.data_atualizacao, today)).push(conversa);
    }
    return ORDER.map(label => ({ label, items: groups.get(label) })).filter(g => g.items.length);
}
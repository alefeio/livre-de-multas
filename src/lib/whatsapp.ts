/** Número e padrão de URL usados pelo GTM (não alterar o domínio nem o formato wa.me). */
export const WHATSAPP_PHONE = "5591981006131";

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`;
}

export const HOME_WHATSAPP_MESSAGE =
  "Olá! Recebi uma notificação ou multa de trânsito e gostaria de solicitar uma análise do meu caso.";

export const HOME_WHATSAPP_HREF = whatsappLink(HOME_WHATSAPP_MESSAGE);

/** Atributo complementar — não substitui href, classes nem texto do clique. */
export const WHATSAPP_GTM_ATTR = "whatsapp-cta" as const;

/** Mensagem padrão quando o artigo não traz um link de WhatsApp no texto. */
export function articleWhatsappMessage(articleTitle: string): string {
  const title = articleTitle.trim() || "um artigo do blog";
  return `Olá! Vim do blog da Livre de Multas pelo artigo "${title}" e gostaria de orientação sobre meu caso.`;
}

/** Usa a mesma mensagem dos links de WhatsApp já presentes no texto do artigo. */
export function extractArticleWhatsappMessage(html: string | null | undefined): string | null {
  if (!html) return null;
  const match = html.match(
    /https?:\/\/wa\.me\/5591981006131\?[^"'<\s]*text=([^"'<\s]+)/i
  );
  if (!match?.[1]) return null;
  try {
    const decoded = decodeURIComponent(match[1].replace(/\+/g, " ")).trim();
    return decoded || null;
  } catch {
    return null;
  }
}

export function articleWhatsappHref(articleTitle: string, html?: string | null): string {
  return whatsappLink(extractArticleWhatsappMessage(html) || articleWhatsappMessage(articleTitle));
}

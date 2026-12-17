export const PROFESSIONAL_NAME = "Pablo Roberto";
export const PROFESSIONAL_ROLE = "Especialista em Direito de Trânsito";
export const PROFESSIONAL_PHOTO_ALT =
  "Pablo Roberto, especialista em Direito de Trânsito em Belém";

/** Display-only cleanup so published quotes do not present the client as an advogado. */
export function publicProfessionalCopy(text: string): string {
  return text
    .replace(
      /\b[Oo] advogado Pablo Roberto\b/g,
      "Pablo Roberto, especialista em Direito de Trânsito"
    )
    .replace(
      /\badvogado Pablo Roberto\b/gi,
      "especialista em Direito de Trânsito Pablo Roberto"
    );
}

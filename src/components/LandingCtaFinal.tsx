import React from "react";
import { HOME_WHATSAPP_HREF, WHATSAPP_GTM_ATTR } from "lib/whatsapp";

export default function LandingCtaFinal() {
  return (
    <section className="bg-[#142033] py-16 md:py-20" id="cta-final">
      <div className="mx-auto max-w-3xl px-5 text-center sm:px-6 md:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e4c98a]">Próximo passo</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold text-white md:text-4xl">
          Envie sua notificação para análise
        </h2>
        <p className="mt-4 text-base leading-7 text-white/75 md:text-lg">
          Atendimento jurídico em Direito de Trânsito em Belém. Cada caso é analisado
          individualmente.
        </p>
        <a
          href={HOME_WHATSAPP_HREF}
          target="_blank"
          rel="noopener noreferrer"
          data-gtm={WHATSAPP_GTM_ATTR}
          className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f8f4e] px-8 text-base font-semibold text-white transition hover:bg-[#187a42] sm:w-auto"
        >
          Enviar notificação pelo WhatsApp
        </a>
      </div>
    </section>
  );
}

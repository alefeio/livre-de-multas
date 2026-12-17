import React from "react";
import { HOME_WHATSAPP_HREF, WHATSAPP_GTM_ATTR } from "lib/whatsapp";

const SITUATIONS = [
  { title: "Notificação de autuação", detail: "Multa ou auto de infração recebido" },
  { title: "DETRAN-PA", detail: "Recurso e defesa administrativa estadual" },
  { title: "SEMOB / SEGBEL", detail: "Multas municipais em Belém" },
  { title: "Suspensão da CNH", detail: "Processo administrativo de habilitação" },
  { title: "CNH provisória", detail: "Infrações no período da PPD" },
  { title: "Lei Seca / bafômetro", detail: "Autuações relacionadas à alcoolemia" },
  { title: "Multas gravíssimas", detail: "Infrações de maior gravidade" },
  { title: "Excesso de velocidade", detail: "Autuações por radar ou fiscalização" },
];

export default function LandingProblemSection() {
  return (
    <section className="bg-[#f7f4ee] py-16 md:py-24" id="multas">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 md:px-10">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6a32]">Atendimento</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight !text-[#142033] md:text-4xl">
            Recebeu uma notificação ou precisa recorrer de uma multa?
          </h2>
          <p className="mt-4 text-base leading-7 text-[#4d5563] md:text-lg">
            Atendimento jurídico em Direito de Trânsito para análise de notificações e recursos
            administrativos, inclusive junto ao DETRAN-PA e à SEMOB/SEGBEL em Belém.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SITUATIONS.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-[#e4dccf] bg-white p-5 shadow-[0_10px_30px_rgba(20,32,51,0.04)]"
            >
              <span className="mb-4 block h-px w-8 bg-[#c6a15b]" />
              <h3 className="font-serif text-lg font-semibold !text-[#142033]">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#5c6570]">{item.detail}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href={HOME_WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            data-gtm={WHATSAPP_GTM_ATTR}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#142033] px-8 text-sm font-semibold text-white transition hover:bg-[#1c2d46] sm:w-auto"
          >
            Enviar notificação pelo WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

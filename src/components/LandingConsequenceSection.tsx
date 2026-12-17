import React from "react";
import { HOME_WHATSAPP_HREF, WHATSAPP_GTM_ATTR } from "lib/whatsapp";

const ANALYZED = [
  "Órgão autuador (DETRAN-PA, SEMOB/SEGBEL e demais)",
  "Enquadramento da infração",
  "Datas e prazos informados na notificação",
  "Identificação do veículo e dados da autuação",
  "Fase do processo administrativo",
  "Documentação disponível para análise",
];

export default function LandingConsequenceSection() {
  return (
    <section className="bg-[#f7f4ee] py-16 md:py-24" id="analise">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-6 md:grid-cols-[0.9fr_1.1fr] md:items-start md:px-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6a32]">Análise</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold !text-[#142033] md:text-4xl">
            O que é analisado
          </h2>
          <p className="mt-4 text-base leading-7 text-[#4d5563] md:text-lg">
            A orientação depende dos documentos e das circunstâncias de cada caso. Em geral,
            a análise observa:
          </p>
          <a
            href={HOME_WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            data-gtm={WHATSAPP_GTM_ATTR}
            className="mt-8 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#142033] px-7 text-sm font-semibold text-white transition hover:bg-[#1c2d46] sm:w-auto"
          >
            Enviar notificação para análise
          </a>
        </div>

        <ul className="grid gap-3">
          {ANALYZED.map((item, index) => (
            <li
              key={item}
              className="flex items-start gap-4 rounded-2xl border border-[#e4dccf] bg-white px-5 py-4"
            >
              <span className="font-serif text-lg text-[#8a6a32]">{String(index + 1).padStart(2, "0")}</span>
              <span className="pt-0.5 text-sm font-medium leading-6 text-[#142033] md:text-base">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

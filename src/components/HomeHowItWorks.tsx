import React from "react";
import { HOME_WHATSAPP_HREF, WHATSAPP_GTM_ATTR } from "lib/whatsapp";

const STEPS = [
  { num: "01", title: "Envie a notificação", text: "Encaminhe a notificação ou os documentos pelo WhatsApp." },
  { num: "02", title: "Análise do caso", text: "O caso e os prazos são analisados com base na documentação." },
  { num: "03", title: "Orientação", text: "Você recebe orientação sobre as possibilidades do caso." },
];

export default function HomeHowItWorks() {
  return (
    <section className="bg-[#101826] py-16 md:py-24" id="como-funciona">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 md:px-10">
        <div className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e4c98a]">Como funciona</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-white md:text-4xl">
            Como funciona
          </h2>
          <p className="mt-4 text-base leading-7 text-white/70 md:text-lg">
            Processo simples, sem promessa de resultado. Cada situação depende dos documentos e
            das circunstâncias específicas.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <article key={step.num} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-7">
              <span className="font-serif text-3xl text-[#e4c98a]">{step.num}</span>
              <h3 className="mt-4 font-serif text-xl text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/65">{step.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href={HOME_WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            data-gtm={WHATSAPP_GTM_ATTR}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f8f4e] px-8 text-sm font-semibold text-white transition hover:bg-[#187a42] sm:w-auto"
          >
            Enviar notificação pelo WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

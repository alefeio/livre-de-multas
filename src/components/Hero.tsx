import React from "react";
import Image from "next/image";
import { HOME_WHATSAPP_HREF, WHATSAPP_GTM_ATTR } from "lib/whatsapp";
import {
  PROFESSIONAL_NAME,
  PROFESSIONAL_PHOTO_ALT,
  PROFESSIONAL_ROLE,
} from "lib/professionalIdentity";

const PROFISSIONAL = {
  nome: PROFESSIONAL_NAME,
  foto: "/images/profissional.jpg",
  alt: PROFESSIONAL_PHOTO_ALT,
};

export default function Hero() {
  return (
    <section
      className="relative overflow-hidden bg-[#101826] pb-16 pt-28 md:pb-24 md:pt-36"
      id="inicio"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-[radial-gradient(circle_at_top_right,rgba(198,161,91,0.18),transparent_55%)] md:block" />
        <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-[#c6a15b]/40 to-transparent" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:px-10">
        <div className="flex flex-col gap-5 md:gap-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#e4c98a]">
            Belém – PA
          </p>

          <h1 className="max-w-xl font-serif text-[2.35rem] font-semibold leading-[1.12] text-white sm:text-5xl md:text-[3.4rem]">
            Recebeu uma multa de trânsito?
          </h1>

          <p className="max-w-xl text-base leading-7 text-white/80 md:text-lg">
            Atuação jurídica em Direito de Trânsito para análise de multas, notificações e
            processos administrativos em Belém — incluindo DETRAN-PA e SEMOB/SEGBEL.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={HOME_WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              data-gtm={WHATSAPP_GTM_ATTR}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1f8f4e] px-7 text-base font-semibold text-white transition hover:bg-[#187a42]"
            >
              Enviar notificação pelo WhatsApp
            </a>
          </div>

          <p className="text-sm text-white/55">
            Cada caso deve ser analisado individualmente. O contato não gera obrigação.
          </p>

          <ul className="mt-2 grid gap-3 border-t border-white/10 pt-5 text-sm text-white/80 sm:text-base">
            <li className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#c6a15b]" />
              <span>Análise de notificações e recursos administrativos</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#c6a15b]" />
              <span>DETRAN-PA, SEMOB/SEGBEL, suspensão da CNH e CNH provisória</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#c6a15b]" />
              <span>Atendimento em Belém pelo WhatsApp</span>
            </li>
          </ul>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] border border-[#c6a15b]/25" />
          <div className="relative overflow-hidden rounded-[1.6rem] bg-[#182433]">
            <div className="relative h-[280px] w-full sm:h-[360px] md:h-[460px]">
              <Image
                src={PROFISSIONAL.foto}
                alt={PROFISSIONAL.alt}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 46vw"
                className="object-cover object-top"
              />
            </div>
            <div className="border-t border-white/10 bg-[#f7f4ee] px-5 py-5 md:px-6">
              <p className="font-serif text-xl text-[#142033]">{PROFISSIONAL.nome}</p>
              <p className="mt-1 text-sm font-medium text-[#8a6a32]">{PROFESSIONAL_ROLE}</p>
              <a
                href={HOME_WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                data-gtm={WHATSAPP_GTM_ATTR}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#142033] px-6 text-sm font-semibold text-white transition hover:bg-[#1c2d46]"
              >
                Enviar notificação para análise
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

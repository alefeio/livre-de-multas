import { useState } from "react";
import { FaPlus, FaMinus } from "react-icons/fa";

interface FAQItem {
  id: string;
  pergunta: string;
  resposta: string;
}

interface FAQProps {
  faqs: FAQItem[];
}

/** FAQs padrão para SEO (perguntas que as pessoas pesquisam no Google) */
const DEFAULT_FAQS: FAQItem[] = [
  { id: "faq-1", pergunta: "CNH provisória perde com multa?", resposta: "Depende do tipo de infração. Multas gravíssimas e algumas específicas (como excesso de velocidade acima de 50%, recusa ao bafômetro, direção perigosa) podem impedir a emissão da CNH definitiva ou gerar processo de suspensão. Por isso é importante analisar a notificação antes do prazo." },
  { id: "faq-2", pergunta: "Multa gravíssima perde CNH provisória?", resposta: "Sim. Multas gravíssimas na CNH provisória (PPD) podem impedir a obtenção da CNH definitiva, dependendo do enquadramento e do histórico. A análise da notificação e dos prazos é fundamental para definir os próximos passos." },
  { id: "faq-3", pergunta: "Posso recorrer multa na PPD?", resposta: "Sim. Você tem direito a apresentar defesa e recurso administrativo. O prazo costuma vir na notificação. Antes de pagar ou deixar o prazo vencer, vale analisar a notificação para orientação sobre os próximos passos." },
  { id: "faq-4", pergunta: "Quanto tempo dura a CNH provisória?", resposta: "A CNH provisória (PPD) tem validade de 12 meses. Nesse período, infrações gravíssimas ou que gerem processo de suspensão podem impedir a troca pela CNH definitiva. Por isso, ao receber uma multa, é importante analisar o caso dentro do prazo." },
];

export default function FAQ({ faqs }: FAQProps) {
  const list = faqs?.length > 0 ? faqs : DEFAULT_FAQS;
  const [open, setOpen] = useState<number | null>(null);

  const toggleOpen = (index: number) => {
    setOpen(open === index ? null : index);
  };

  return (
    <section className="w-full bg-[#f7f4ee]">
      <div className="mx-auto flex max-w-5xl flex-col px-5 py-16 md:px-10 md:py-24">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6a32]">Dúvidas</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold !text-[#142033] md:text-4xl">
            Perguntas frequentes
          </h2>
        </div>

        <div className="divide-y divide-[#e4dccf] overflow-hidden rounded-2xl border border-[#e4dccf] bg-white">
          {list.map((faq, idx) => (
            <div key={faq.id}>
              <button
                onClick={() => toggleOpen(idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left md:px-6"
              >
                <span className="font-serif text-base text-[#142033] md:text-lg">
                  {faq.pergunta}
                </span>
                <span className="text-[#8a6a32]">
                  {open === idx ? <FaMinus /> : <FaPlus />}
                </span>
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  open === idx ? "max-h-96 px-5 pb-5 opacity-100 md:px-6" : "max-h-0 px-5 opacity-0 md:px-6"
                }`}
              >
                <p className="text-sm leading-7 text-[#4d5563] md:text-base">
                  {faq.resposta}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

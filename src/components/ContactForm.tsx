import React, { useState, ChangeEvent } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { formatPhoneNumber } from "utils/formatPhoneNumber";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

/** Dispara evento no dataLayer para o GTM (configure a conversão ALE-LEAD no Tag Manager) */
function pushLeadEvent() {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: "ale_lead" });
}

const ContactForm: React.FC<{ pageSlug?: string }> = ({ pageSlug }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("");
  const [receivedNotification, setReceivedNotification] = useState("");
  const [deadline, setDeadline] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<
    "success" | "error" | "submitting" | ""
  >("");

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPhone(formatPhoneNumber(e.target.value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");

    const messageFull =
      [receivedNotification && `Notificação: ${receivedNotification}`, deadline && `Prazo: ${deadline}`]
        .filter(Boolean)
        .join(". ") + (message ? (receivedNotification || deadline ? "\n\n" : "") + message : "");
    const messageToSend = (messageFull || message || "").trim() || "(Sem descrição)";
    const messageWithOrigin = pageSlug ? `[Origem: ${pageSlug}]\n\n${messageToSend}` : messageToSend;

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: phone || undefined,
          serviceOfInterest: service || undefined,
          message: messageWithOrigin,
        }),
      });

      if (res.ok) {
        pushLeadEvent();
        setStatus("success");
        setName("");
        setEmail("");
        setPhone("");
        setService("");
        setReceivedNotification("");
        setDeadline("");
        setMessage("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="relative mx-auto max-w-2xl rounded-2xl border border-[#e4dccf] bg-[#fbf8f3] p-6 shadow-[0_18px_50px_rgba(16,24,38,0.18)] md:p-10">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a6a32]">Contato</p>
        <h2 className="mt-3 font-serif text-3xl font-semibold !text-[#142033] md:text-4xl">
          Analisar meu caso
        </h2>
        <p className="mt-3 text-base leading-7 text-[#4d5563] md:text-lg">
          Preencha os dados abaixo para que possamos entender sua situação.
          Quanto antes analisarmos, melhor para organizar os prazos.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Nome */}
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome completo"
          required
          className="input-base"
        />

        {/* E-mail */}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Seu e-mail"
          required
          className="input-base"
        />

        {/* Telefone */}
        <input
          type="text"
          value={phone}
          onChange={handlePhoneChange}
          placeholder="Telefone / WhatsApp"
          required
          className="input-base"
        />

        {/* Tipo de caso */}
        <select
          value={service}
          onChange={(e) => setService(e.target.value)}
          required
          className="input-base"
        >
          <option value="">Qual é o seu caso?</option>
          <option value="DETRAN_PA">Multa / notificação DETRAN-PA</option>
          <option value="SEMOB_SEGBEL">Multa SEMOB / SEGBEL</option>
          <option value="CNH_PROVISORIA">Multa na CNH provisória</option>
          <option value="BAFOMETRO">Bafômetro / Recusa</option>
          <option value="SUSPENSAO">Suspensão da CNH</option>
          <option value="EXCESSO_50">Excesso acima de 50%</option>
          <option value="MANOBRA_PERIGOSA">Manobra perigosa / racha</option>
          <option value="SEM_CAPACETE">Multa sem capacete</option>
          <option value="OUTRO">Outro</option>
        </select>

        {/* Já recebeu notificação? */}
        <select
          value={receivedNotification}
          onChange={(e) => setReceivedNotification(e.target.value)}
          className="input-base text-sm sm:text-base"
        >
          <option value="">Você já recebeu notificação?</option>
          <option value="SIM">Sim</option>
          <option value="NAO">Não</option>
          <option value="NAO_SEI">Não sei</option>
        </select>

        {/* Prazo */}
        <input
          type="text"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          placeholder="Qual é o prazo informado na notificação? (se souber)"
          className="input-base"
        />

        {/* Mensagem */}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Descreva brevemente o que aconteceu..."
          rows={4}
          className="input-base resize-none"
        />

        {/* Botão */}
        <button
          type="submit"
          disabled={status === "submitting"}
          className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#142033] px-6 font-semibold text-white transition hover:bg-[#1c2d46] disabled:opacity-60"
        >
          {status === "submitting" ? "Enviando..." : "Quero analisar meu caso"}
          <FaPaperPlane />
        </button>

        {/* Feedback */}
        {status === "success" && (
          <p className="text-green-600 text-center font-medium">
            Recebemos suas informações. Em breve entraremos em contato.
          </p>
        )}

        {status === "error" && (
          <p className="text-red-600 text-center font-medium">
            Ocorreu um erro ao enviar. Tente novamente.
          </p>
        )}

        <p className="text-xs text-gray-500 text-center mt-2">
          Cada situação deve ser analisada individualmente. O envio das
          informações não garante resultado específico.
        </p>
      </form>
    </div>
  );
};

export default ContactForm;

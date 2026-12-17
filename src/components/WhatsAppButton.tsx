import { FaWhatsapp, FaInstagram, FaFacebook } from "react-icons/fa";
import { WHATSAPP_GTM_ATTR } from "lib/whatsapp";

const DEFAULT_WHATSAPP_HREF = "https://wa.me/5591981006131";

type WhatsAppButtonProps = {
  href?: string;
  showSocial?: boolean;
};

export default function WhatsAppButton({ href, showSocial = true }: WhatsAppButtonProps) {
  const whatsappUrl = href || DEFAULT_WHATSAPP_HREF;

  return (
    <div
      className="fixed right-4 z-30 flex justify-between gap-2"
      style={{ bottom: "calc(1rem + var(--ldm-cookie-offset, 0px))" }}
    >
      {showSocial && (
        <>
          <a
            href="https://www.facebook.com/profile.php?id=61552915675746"
            target="_blank"
            rel="noopener noreferrer"
            className="z-10 hidden h-12 w-12 items-center justify-center rounded-full bg-[#142033] text-white shadow-[0_8px_24px_rgba(0,0,0,0.22)] ring-1 ring-white/15 transition hover:bg-[#1c2d46] md:inline-flex"
          >
            <FaFacebook className="w-7 h-7 text-primary-default" />
          </a>

          <a
            href="https://www.instagram.com/livredemultasoficial"
            target="_blank"
            rel="noopener noreferrer"
            className="z-10 hidden h-12 w-12 items-center justify-center rounded-full bg-[#142033] text-white shadow-[0_8px_24px_rgba(0,0,0,0.22)] ring-1 ring-white/15 transition hover:bg-[#1c2d46] md:inline-flex"
          >
            <FaInstagram className="w-7 h-7 text-primary-default" />
          </a>
        </>
      )}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-gtm={WHATSAPP_GTM_ATTR}
        className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1f8f4e] text-white shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition hover:bg-[#187a42]"
        aria-label="Falar no WhatsApp"
      >
        <FaWhatsapp className="w-7 h-7 text-primary-default" />
      </a>
    </div>
  );
}

import { excludeRetiredAreaLinks } from "lib/retiredAreas";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { LinkItem } from "../types";
import { MdMenu, MdClose, MdAccountCircle } from "react-icons/md";

interface MenuProps {
  menuData: {
    logoUrl: string;
    links: LinkItem[];
  } | null;
  whatsappHref?: string;
}

const DEFAULT_WHATSAPP_HREF = "https://wa.me/5591981006131";

export function Menu({ menuData, whatsappHref }: MenuProps) {
  const openWhatsAppUrl = whatsappHref || DEFAULT_WHATSAPP_HREF;
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { data: session, status } = useSession();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mounted]);

  useEffect(() => {
    if (menuOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [menuOpen]);

  if (!menuData) return null;

  const { logoUrl } = menuData;
  const links = excludeRetiredAreaLinks(menuData.links || []);

  const authButton =
    !mounted ? null : status === "loading" ? (
      <span className="text-sm text-white/60">Carregando...</span>
    ) : (
      session && (
        <Link
          href="/admin"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-1 text-sm font-medium text-white/90 hover:text-[#e4c98a]"
        >
          <MdAccountCircle className="h-5 w-5" />
          Minha Conta
        </Link>
      )
    );

  return (
    <>
    <header
      className="fixed left-0 top-0 z-40 w-full border-b border-white/10 bg-[#101826]"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-4 md:px-8">
        <Link href="/" aria-label="Página inicial" className="flex items-center gap-3">
          <img
            src={logoUrl || "/images/logo.png"}
            alt="Livre de Multas Oficial"
            className="h-12 w-12 object-contain md:h-14 md:w-14"
          />
          <span className="hidden leading-tight sm:block">
            <span className="block font-serif text-lg text-white">Livre de Multas</span>
            <span className="block text-[11px] uppercase tracking-[0.16em] text-[#e4c98a]">
              Direito de Trânsito
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map(({ text, url, target }) => (
            <Link
              key={url}
              href={url}
              target={target}
              onClick={() => setMenuOpen(false)}
              className="text-sm font-medium tracking-wide text-white/85 transition hover:text-[#e4c98a]"
            >
              {text}
            </Link>
          ))}
          {authButton}
          <a
            href={openWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center rounded-full bg-[#1f8f4e] px-4 text-sm font-semibold text-white transition hover:bg-[#187a42]"
          >
            WhatsApp
          </a>
        </nav>

        <button
          aria-label="Abrir menu"
          onClick={() => setMenuOpen((v) => !v)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white md:hidden"
        >
          {menuOpen ? <MdClose className="h-6 w-6" /> : <MdMenu className="h-6 w-6" />}
        </button>
      </div>
    </header>

      <nav
        className={`fixed inset-x-0 top-[4.5rem] bottom-0 z-50 md:hidden ${
          menuOpen ? "block" : "hidden"
        }`}
        style={{ backgroundColor: "#101826" }}
      >
        <ul className="flex list-none flex-col px-6 py-4 text-lg text-white">
          {links.map(({ text, url, target }) => (
            <li key={url}>
              <Link
                href={url}
                target={target}
                onClick={() => setMenuOpen(false)}
                className="block border-b border-white/10 py-4 text-white hover:text-[#e4c98a]"
              >
                {text}
              </Link>
            </li>
          ))}

          {mounted && session && (
            <li>
              <Link
                href="/admin"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 py-4 text-white hover:text-[#e4c98a]"
              >
                <MdAccountCircle className="h-5 w-5" />
                Minha Conta
              </Link>
            </li>
          )}
          <li className="pt-6">
            <a
              href={openWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#1f8f4e] font-semibold text-white"
            >
              WhatsApp
            </a>
          </li>
        </ul>
      </nav>
    </>
  );
}

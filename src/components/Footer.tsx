import Image from "next/image";
import Link from "next/link";
import { Sparkles, ShieldCheck, Phone, Mail, MessageCircle } from "lucide-react";
import { storeConfig } from "@/config/store.config";

const BADGE_ICONS = {
  shield: ShieldCheck,
  sparkles: Sparkles,
  phone: Phone,
};

export function Footer() {
  const whatsappNumber = storeConfig.whatsapp.number;

  return (
    <footer className="bg-[#241416] text-[#F4E5BD] border-t border-[#D4AF37]/30 mt-auto">
      {/* Top Trust Ribbon */}
      <div className="border-b border-[#D4AF37]/20 py-8 bg-[#1B0E10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          {storeConfig.trustBadges.map((badge) => {
            const Icon = BADGE_ICONS[badge.icon] || Sparkles;
            return (
              <div key={badge.title} className="flex items-center justify-center md:justify-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#722F37] border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-serif-luxury font-bold text-sm text-[#FDFBF7]">{badge.title}</h5>
                  <p className="text-xs text-[#EADBCE]/70">{badge.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Brand Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 flex-shrink-0">
              <Image
                src={storeConfig.brand.logoPath}
                alt={storeConfig.brand.displayName}
                fill
                className="object-contain"
              />
            </div>
            <div>
              <span className="font-serif-luxury text-xl font-bold tracking-wide text-[#F4E5BD] block leading-tight">
                {storeConfig.brand.displayName}
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-tight sm:tracking-widest text-[#D4AF37] block mt-0.5 whitespace-nowrap">
                {storeConfig.brand.shortTagline}
              </span>
            </div>
          </div>
          <p className="text-xs text-[#EADBCE]/80 leading-relaxed">
            {storeConfig.brand.description}
          </p>

          {/* Social Follow */}
          {storeConfig.brand.instagramUrl && (
            <div className="pt-2">
              <h5 className="font-serif-luxury text-xs font-semibold text-[#D4AF37] uppercase tracking-wider mb-2">
                Follow Us
              </h5>
              <a
                href={storeConfig.brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#722F37]/60 border border-[#D4AF37]/40 text-[#F4E5BD] hover:text-white hover:bg-[#833AB4] hover:border-white transition-all shadow-sm group"
                aria-label={`Follow ${storeConfig.brand.name} on Instagram`}
              >
                <svg
                  className="w-4 h-4 text-[#F4E5BD] group-hover:text-white group-hover:scale-110 transition-transform"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span className="text-xs font-medium tracking-wide">
                  {storeConfig.brand.instagramHandle || storeConfig.brand.name}
                </span>
              </a>
            </div>
          )}
        </div>

        {/* Collections */}
        <div>
          <h4 className="font-serif-luxury text-sm font-semibold text-[#D4AF37] uppercase tracking-wider mb-3">
            {storeConfig.catalog.itemsLabel}
          </h4>
          <ul className="space-y-2 text-xs text-[#EADBCE]/80">
            {storeConfig.catalog.categories.map((cat) => (
              <li key={cat}>
                <Link href={`/?type=${encodeURIComponent(cat)}`} className="hover:text-white transition-colors">
                  {cat}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link href="/privacy-policy" className="text-[#D4AF37] hover:underline font-semibold transition-colors">
                DPDP Privacy Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Information */}
        <div>
          <h4 className="font-serif-luxury text-sm font-semibold text-[#D4AF37] uppercase tracking-wider mb-3">
            Contact Information
          </h4>
          <ul className="space-y-2.5 text-xs text-[#EADBCE]/80">
            <li>
              <a
                href={`tel:${storeConfig.brand.phone}`}
                className="hover:text-white transition-colors flex items-center gap-1.5"
              >
                <span>📞 {storeConfig.brand.phone}</span>
              </a>
            </li>
            <li>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-white transition-colors group"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366] flex-shrink-0 group-hover:scale-110 transition-transform" />
                <span className="font-medium underline underline-offset-4 decoration-[#D4AF37]/50 group-hover:decoration-white">
                  Connect to WhatsApp
                </span>
              </a>
            </li>
            <li className="flex items-start gap-1.5">
              <span className="leading-relaxed">📍 {storeConfig.brand.location}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
              <span>Email: {storeConfig.brand.email}</span>
            </li>
            {storeConfig.brand.gstNumber && (
              <li className="flex items-center gap-2 pt-1 border-t border-[#D4AF37]/20">
                <span className="text-[#D4AF37] font-medium">GST Number:</span>
                <span>{storeConfig.brand.gstNumber}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Copyright Bar */}
      <div className="border-t border-[#D4AF37]/25 py-4 px-4 sm:px-6 lg:px-8 text-xs text-[#EADBCE]/70 bg-[#1A0C0E]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="order-2 sm:order-1">
            <a
              href="https://outsourco.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#722F37]/80 to-[#54151C] border border-[#D4AF37] text-white shadow-sm hover:shadow-md hover:border-[#F4E5BD] hover:scale-[1.02] active:scale-[0.98] transition-all group"
            >
              <span className="text-[11px] text-[#EADBCE] font-normal">A product by</span>
              <span className="font-bold text-xs uppercase tracking-wider text-[#F4E5BD] group-hover:text-white flex items-center gap-1">
                outsourco
                <span className="text-[#D4AF37] font-bold group-hover:translate-x-0.5 transition-transform">↗</span>
              </span>
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 order-1 sm:order-2 text-[11px] text-[#EADBCE]/60">
            <span>© {new Date().getFullYear()} {storeConfig.brand.name}. All designs and images protected.</span>
            <span className="hidden sm:inline text-stone-500">•</span>
            <Link href="/privacy-policy" className="text-[#EADBCE]/80 hover:text-white underline transition-colors">
              DPDP Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

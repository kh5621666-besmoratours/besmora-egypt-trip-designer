import { Link } from "@tanstack/react-router";
import {
  CircleHelp,
  Facebook,
  Globe,
  Instagram,
  Menu,
  ShoppingCart,
  Youtube,
  Check,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LANGS, type Dict, type Lang } from "@/lib/i18n";
import { TOURS } from "@/lib/tours";

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const iconBtn =
  "inline-flex size-9 items-center justify-center rounded-full transition-colors hover:bg-cream/15 focus-visible:outline-2 focus-visible:outline-gold";

const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/", icon: <Facebook className="size-5" /> },
  { label: "X", href: "https://x.com/", icon: <XIcon /> },
  {
    label: "Instagram",
    href: "https://www.instagram.com/",
    icon: <Instagram className="size-5" />,
  },
  { label: "YouTube", href: "https://www.youtube.com/", icon: <Youtube className="size-5" /> },
];

interface Props {
  t: Dict;
  /** Language switcher; left out on pages that are not translated. */
  lang?: Lang;
  onLang?: (l: Lang) => void;
  /** Cart of trip selections; left out on pages without a planner. */
  cartItems?: string[];
}

export function TopBar({ t, lang, onLang, cartItems }: Props) {
  return (
    <header className="bg-navy text-cream">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-3 py-1.5" dir="ltr">
        <nav aria-label="Social media" className="flex items-center gap-0.5">
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={s.label}
              className={iconBtn}
            >
              {s.icon}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-0.5 text-gold">
          {cartItems && (
            <Popover>
              <PopoverTrigger className={`${iconBtn} relative`} aria-label={t.cart}>
                <ShoppingCart className="size-5" />
                {cartItems.length > 0 && (
                  <span
                    data-testid="cart-count"
                    className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-navy"
                  >
                    {cartItems.length}
                  </span>
                )}
              </PopoverTrigger>
              <PopoverContent align="end" className="w-64 text-sm">
                <p className="mb-2 font-display font-bold">{t.cart}</p>
                {cartItems.length === 0 ? (
                  <p className="text-muted-foreground">{t.cartEmpty}</p>
                ) : (
                  <ul className="space-y-1.5">
                    {cartItems.map((c) => (
                      <li key={c} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-gold-deep" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </PopoverContent>
            </Popover>
          )}
          <Popover>
            <PopoverTrigger className={iconBtn} aria-label={t.help}>
              <CircleHelp className="size-5" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 text-sm">
              <p className="mb-2 font-display font-bold">{t.helpTitle}</p>
              <ol className="list-decimal space-y-1 ps-4">
                {t.helpBody.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
              <p className="mt-3 text-xs text-muted-foreground">{t.swift}</p>
            </PopoverContent>
          </Popover>
          {lang && onLang && (
            <DropdownMenu>
              <DropdownMenuTrigger className={iconBtn} aria-label={t.language}>
                <Globe className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{t.language}</DropdownMenuLabel>
                {LANGS.map((l) => (
                  <DropdownMenuItem
                    key={l.id}
                    onSelect={() => onLang(l.id)}
                    className="justify-between gap-6"
                  >
                    {l.label}
                    {l.id === lang && <Check className="size-4" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger className={iconBtn} aria-label={t.toursMenu}>
              <Menu className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuItem asChild>
                <Link to="/">{t.tripDesigner}</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>{t.toursMenu}</DropdownMenuLabel>
              {TOURS.map((tour) => (
                <DropdownMenuItem key={tour.slug} asChild>
                  <Link to="/tours/$slug" params={{ slug: tour.slug }}>
                    {tour.title}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

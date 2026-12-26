"use client";

import { useRef } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

import { ROUTES } from "@/constants/domain";

const QUICK_LINKS = [
  { label: "Home", href: ROUTES.home },
  { label: "Explore Products", href: ROUTES.explore },
  { label: "Become a Seller", href: ROUTES.becomeSeller },
  { label: "About", href: ROUTES.about },
  { label: "Contact", href: ROUTES.contact },
] as const;

const CATEGORY_LINKS = [
  { label: "UI Kits", slug: "ui-kits" },
  { label: "Website Templates", slug: "website-templates" },
  { label: "Source Code", slug: "source-code-packages" },
  { label: "Graphics", slug: "graphics" },
  { label: "Illustrations", slug: "illustrations" },
  { label: "E-books", slug: "e-books" },
  { label: "Presentation Templates", slug: "presentation-templates" },
] as const;

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });

  const wordmarkY = useTransform(scrollYProgress, [0, 1], [44, 0]);
  const wordmarkOpacity = useTransform(scrollYProgress, [0, 1], [0.02, 0.09]);

  return (
    <footer
      ref={footerRef}
      className="relative bg-midnight text-snow pt-12 sm:pt-14 px-5 sm:px-8 lg:px-12 rounded-t-[28px] sm:rounded-t-[32px] overflow-hidden mt-auto"
    >
      <div className="max-w-[1120px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 sm:pb-12 border-b border-slate">
          {/* Column 1: Brand + Social */}
          <div className="sm:col-span-1 lg:col-span-4 flex flex-col gap-5">
            <Link
              href={ROUTES.home}
              className="inline-flex items-center gap-3 self-start"
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect x="0" y="0" width="8" height="8" fill="#FFFFFF" />
                <rect x="8" y="0" width="8" height="8" fill="#FFFFFF" />
                <path
                  d="M16 0H20C22.2091 0 24 1.79086 24 4V8H16V0Z"
                  fill="#C8F23D"
                />
                <rect x="0" y="8" width="8" height="8" fill="#FFFFFF" />
                <path
                  d="M16 8H24V12C24 14.2091 22.2091 16 20 16H16V8Z"
                  fill="#FFFFFF"
                />
                <rect x="0" y="16" width="8" height="8" fill="#FFFFFF" />
              </svg>
              <span className="font-h3 text-h3 text-snow tracking-tight">
                PixelMart
              </span>
            </Link>

            <p className="font-body text-body-sm text-fog max-w-xs">
              A bright modern gallery where independent creators sell UI kits,
              templates, code, and digital craft.
            </p>

            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on X"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate text-snow hover:border-volt hover:text-volt transition-colors duration-micro"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="PixelMart on GitHub"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-slate text-snow hover:border-volt hover:text-volt transition-colors duration-micro"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="sm:col-span-1 lg:col-span-2 flex flex-col gap-3.5">
            <h3 className="font-eyebrow text-eyebrow uppercase text-volt">
              Quick Links
            </h3>
            <ul className="flex flex-col gap-2.5">
              {QUICK_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="font-body text-body-sm text-fog hover:text-volt transition-colors duration-micro inline-block py-0.5"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Categories */}
          <div className="sm:col-span-1 lg:col-span-3 flex flex-col gap-3.5">
            <h3 className="font-eyebrow text-eyebrow uppercase text-volt">
              Categories
            </h3>
            <ul className="flex flex-col gap-2.5">
              {CATEGORY_LINKS.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`${ROUTES.explore}?category=${cat.slug}`}
                    className="font-body text-body-sm text-fog hover:text-volt transition-colors duration-micro inline-block py-0.5"
                  >
                    {cat.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="sm:col-span-1 lg:col-span-3 flex flex-col gap-3.5 min-w-0">
            <h3 className="font-eyebrow text-eyebrow uppercase text-volt">
              Contact
            </h3>
            <ul className="flex flex-col gap-3 min-w-0">
              <li className="flex items-start gap-2.5 min-w-0">
                <Mail
                  size={18}
                  strokeWidth={1.75}
                  className="text-volt mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm text-fog min-w-0 break-all">
                  hello@pixelmart.io
                </span>
              </li>
              <li className="flex items-start gap-2.5 min-w-0">
                <Phone
                  size={18}
                  strokeWidth={1.75}
                  className="text-volt mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm text-fog tabular-nums min-w-0">
                  +880 1711-000420
                </span>
              </li>
              <li className="flex items-start gap-2.5 min-w-0">
                <MapPin
                  size={18}
                  strokeWidth={1.75}
                  className="text-volt mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="font-body text-body-sm text-fog min-w-0">
                  House 24, Road 11, Banani, Dhaka 1213
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-6 flex flex-wrap items-center justify-between gap-4">
          <p className="font-caption text-caption text-fog">
            © 2026 PixelMart. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href={ROUTES.privacy}
              className="font-caption text-caption text-fog hover:text-volt transition-colors duration-micro"
            >
              Privacy Policy
            </Link>
            <Link
              href={ROUTES.terms}
              className="font-caption text-caption text-fog hover:text-volt transition-colors duration-micro"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        {/* Subtle large cropped wordmark rising on scroll */}
        <div
          className="select-none pointer-events-none leading-none text-center overflow-hidden -mb-4 sm:-mb-8 lg:-mb-10 pt-2"
          aria-hidden="true"
        >
          <motion.span
            style={
              shouldReduceMotion
                ? { opacity: 0.06 }
                : { y: wordmarkY, opacity: wordmarkOpacity }
            }
            className="font-display font-bold tracking-tight text-snow block text-[clamp(3.25rem,15vw,11.25rem)] leading-[0.85]"
          >
            PixelMart
          </motion.span>
        </div>
      </div>
    </footer>
  );
}
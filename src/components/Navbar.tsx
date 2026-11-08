import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { Menu, X, Download } from 'lucide-react';
import { site } from '../data';

// Wordmark is derived, never hardcoded - change site.url and it follows.
const domain = site.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
import { cn, ctaGoldRect, ctaGoldRectSm } from '../lib/utils';
import Magnetic from './motion/Magnetic';
import { onSectionClick, type SectionId } from '../lib/scroll';

const links: { href: string; label: string; id: SectionId }[] = [
  { href: '#about', label: 'About', id: 'about' },
  { href: '#services', label: 'Services', id: 'services' },
  { href: '#work', label: 'Work', id: 'work' },
  { href: '#experience', label: 'Experience', id: 'experience' },
  { href: '#contact', label: 'Contact', id: 'contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = ['hero', ...links.map((l) => l.id)]
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const highlighted = hovered ?? active;

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-3 z-50 sm:top-5"
      >
        {/* Same container + gutter as the page sections, so the bar's edges line up with the content. */}
        <div className="mx-auto w-full max-w-content px-4 sm:px-6">
          <motion.nav
            animate={{
              backgroundColor: scrolled ? 'rgba(9,6,10,0.82)' : 'rgba(11,8,12,0.28)',
              borderColor: scrolled ? 'rgba(242,236,238,0.16)' : 'rgba(242,236,238,0.10)',
              boxShadow: scrolled
                ? '0 12px 44px -14px rgba(0,0,0,0.85), 0 0 0 1px rgba(223,54,64,0.10)'
                : '0 10px 40px -14px rgba(0,0,0,0.55)',
            }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full items-center justify-between gap-1 rounded-2xl border px-2 py-2 backdrop-blur-xl sm:gap-2 sm:px-3 md:grid md:grid-cols-[1fr_auto_1fr]"
            aria-label="Primary"
          >
            {/* Wordmark */}
            <a
              href="/"
              onClick={(e) => onSectionClick(e, 'hero')}
              aria-label={`${domain} - back to top`}
              className="group flex shrink-0 items-center gap-2 rounded-lg py-1 pl-1 pr-2 sm:pr-3 md:justify-self-start"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center transition-transform duration-300 group-hover:scale-90">
                <img
                  src="/logo-mark.png"
                  alt=""
                  aria-hidden="true"
                  className="h-full w-full object-contain"
                  width={32}
                  height={32}
                />
              </span>
              <span className="font-mono text-[13px] text-bone/75 transition-colors group-hover:text-bone">
                {domain}
              </span>
            </a>

            {/* Desktop links */}
            <div className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
              {links.map(({ href, label, id }) => (
                <a
                  key={id}
                  href={href}
                  onClick={(e) => onSectionClick(e, id)}
                  onMouseEnter={() => setHovered(id)}
                  className={cn(
                    'relative rounded-lg px-3.5 py-2 font-mono text-[13px] transition-colors duration-200 lg:px-4',
                    highlighted === id ? 'text-gold-light' : 'text-bone/55 hover:text-gold-light'
                  )}
                >
                  {highlighted === id && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className={cn(
                        'absolute inset-0 -z-10 rounded-lg',
                        active === id && hovered === null
                          ? 'bg-gold/10 ring-1 ring-gold/40'
                          : 'bg-gold/5 ring-1 ring-gold/20'
                      )}
                    />
                  )}
                  <span className="relative">{label}</span>
                </a>
              ))}
            </div>

            {/* Actions: Resume CTA (desktop) / menu trigger (mobile) */}
            <div className="flex items-center justify-end">
              <Magnetic strength={0.3} className="max-md:hidden">
                <a href={site.cvLink} download className={ctaGoldRectSm}>
                  <Download className="h-3.5 w-3.5" />
                  Resume
                </a>
              </Magnetic>

              {/* Mobile trigger */}
              <Dialog.Root open={open} onOpenChange={setOpen}>
                <Dialog.Trigger asChild>
                  <button
                    aria-label="Open menu"
                    className="grid h-9 w-9 place-items-center rounded-lg text-bone/80 transition-colors hover:bg-bone/10 md:hidden"
                  >
                    <Menu className="h-5 w-5" />
                  </button>
                </Dialog.Trigger>

                <AnimatePresence>
                  {open && (
                    <Dialog.Portal forceMount>
                      <Dialog.Overlay asChild>
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="fixed inset-0 z-60 bg-coal-950/60 backdrop-blur-xs"
                        />
                      </Dialog.Overlay>
                      <Dialog.Content asChild>
                        <motion.div
                          initial={{ opacity: 0, y: -16, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -16, scale: 0.97 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="fixed inset-x-4 top-3 z-70 rounded-3xl border border-line-strong bg-coal-900/95 p-5 shadow-panel backdrop-blur-xl sm:top-5"
                        >
                          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                          <div className="mb-3 flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <span className="grid h-8 w-8 shrink-0 place-items-center">
                                <img
                                  src="/logo-mark.png"
                                  alt=""
                                  aria-hidden="true"
                                  className="h-full w-full object-contain"
                                  width={32}
                                  height={32}
                                />
                              </span>
                              <span className="font-mono text-[13px] text-bone/75">{domain}</span>
                            </span>
                            <Dialog.Close asChild>
                              <button
                                aria-label="Close menu"
                                className="grid h-9 w-9 place-items-center rounded-lg text-bone/50 transition-colors hover:bg-bone/10 hover:text-bone"
                              >
                                <X className="h-5 w-5" />
                              </button>
                            </Dialog.Close>
                          </div>

                          <div className="flex flex-col">
                            {links.map(({ href, label, id }, i) => (
                              <motion.a
                                key={href}
                                href={href}
                                onClick={(e) => {
                                  onSectionClick(e, id);
                                  setOpen(false);
                                }}
                                initial={{ opacity: 0, x: -14 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.06 + i * 0.05 }}
                                className="rounded-2xl px-4 py-3 font-display text-lg font-medium text-bone transition-colors hover:bg-gold/10 hover:text-gold-light"
                              >
                                {label}
                              </motion.a>
                            ))}
                          </div>

                          <a
                            href={site.cvLink}
                            download
                            onClick={() => setOpen(false)}
                            className={cn('mt-3 justify-center py-3.5 text-sm', ctaGoldRect)}
                          >
                            <Download className="h-4 w-4" />
                            Download resume
                          </a>
                        </motion.div>
                      </Dialog.Content>
                    </Dialog.Portal>
                  )}
                </AnimatePresence>
              </Dialog.Root>
            </div>
          </motion.nav>
        </div>
      </motion.header>
    </>
  );
}
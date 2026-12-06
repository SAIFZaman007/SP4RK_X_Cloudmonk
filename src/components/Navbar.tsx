import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { site } from '../data';

// Wordmark is derived, never hardcoded - change site.url and it follows.
const domain = site.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
import { cn, ctaGold, ctaGoldRectSm } from '../lib/utils';
import Magnetic from './motion/Magnetic';
import NavRail from './NavRail';
import MobileTabBar from './MobileTabBar';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { onSectionClick, type SectionId } from '../lib/scroll';

// The rail needs ~104px of free gutter beside the 1200px content column (16px edge + 70px rail +
// ~18px clearance). With a classic 15px scrollbar that first holds at 1424px wide (89rem), so below
// that, or on a very short window, the top bar stays put and nothing changes.
const RAIL_QUERY = '(min-width: 89rem) and (min-height: 560px)';

const links: { href: string; label: string; id: SectionId }[] = [
  { href: '#about', label: 'About', id: 'about' },
  { href: '#services', label: 'Services', id: 'services' },
  { href: '#work', label: 'Work', id: 'work' },
  { href: '#experience', label: 'Experience', id: 'experience' },
  { href: '#contact', label: 'Contact', id: 'contact' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  // Separate from `scrolled`, with hysteresis (in at 48px, back out below 12px) so a trackpad
  // bounce around one threshold cannot make the bar and the rail trade places repeatedly.
  const [pastTop, setPastTop] = useState(false);
  const [active, setActive] = useState('');
  const [hovered, setHovered] = useState<string | null>(null);

  const railCapable = useMediaQuery(RAIL_QUERY);
  const railed = railCapable && pastTop;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setPastTop((prev) => (prev ? y > 12 : y > 48));
    };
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
        className={cn('fixed inset-x-0 top-3 z-50 sm:top-5', railed && 'pointer-events-none')}
      >
        {/* Hands over to the side rail once the page is scrolled (wide desktops only). Wrapped
            separately so the header's own entrance animation above stays exactly as it was. */}
        <motion.div
          initial={false}
          animate={railed ? { opacity: 0, y: -20 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          inert={railed}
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

              {/* Actions: Resume CTA (desktop) / download icon (mobile) */}
              <div className="flex items-center justify-end">
                <Magnetic strength={0.3} className="max-md:hidden">
                  <a href={site.cvLink} download className={ctaGoldRectSm}>
                    <Download className="h-3.5 w-3.5" />
                    Resume
                  </a>
                </Magnetic>

                {/* Mobile: the menu now lives in the bottom bar, so this slot is a one-tap resume download. */}
                <a
                  href={site.cvLink}
                  download
                  aria-label="Download resume"
                  className={cn('grid h-10 w-10 place-items-center rounded-lg md:hidden', ctaGold)}
                >
                  <Download className="h-[18px] w-[18px]" />
                </a>
              </div>
            </motion.nav>
          </div>
        </motion.div>
      </motion.header>

      <MobileTabBar links={links} active={active} />

      {railCapable && (
        <NavRail
          links={links}
          active={active}
          visible={railed}
          homeLabel={`${domain} - back to top`}
          cvLink={site.cvLink}
        />
      )}
    </>
  );
}
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { navIcons } from './navIcons';
import { cn, ctaGold } from '../lib/utils';
import { onSectionClick, type SectionId } from '../lib/scroll';

/**
 * Vertical navigation rail. Takes over from the top bar on wide desktops once the page is scrolled
 * (Navbar decides when). Same destinations, same scroll-spy state, same square-rounded shape as the
 * top bar - icon-only, with the label in a tooltip and as the accessible name.
 */

// Label bubble that opens to the right of an icon on hover or keyboard focus.
const tooltip =
  'pointer-events-none absolute left-full top-1/2 ml-4 -translate-y-1/2 -translate-x-1 whitespace-nowrap rounded-md border border-line-strong bg-coal-950/95 px-2.5 py-1 font-mono text-[12px] text-bone opacity-0 shadow-panel transition-[opacity,translate] duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100';

const slot =
  'group relative grid h-12 w-12 place-items-center rounded-lg outline-none focus-visible:ring-1 focus-visible:ring-gold/60';

export default function NavRail({
  links,
  active,
  visible,
  homeLabel,
  cvLink,
}: {
  links: { href: string; label: string; id: SectionId }[];
  active: string;
  /** Whether the rail is currently shown. While hidden it is inert and out of the accessibility tree. */
  visible: boolean;
  homeLabel: string;
  cvLink: string;
}) {
  return (
    // The wrapper only positions the rail (vertically centred, at the left edge) and must never
    // swallow clicks meant for the page, so it ignores pointer events itself.
    <div className="pointer-events-none fixed inset-y-0 left-4 z-50 flex items-center">
      <motion.nav
        aria-label="Primary"
        aria-hidden={!visible}
        inert={!visible}
        initial={false}
        animate={visible ? { opacity: 1, x: 0 } : { opacity: 0, x: -32 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{
          pointerEvents: visible ? 'auto' : 'none',
          backgroundColor: 'rgba(9,6,10,0.82)',
          boxShadow: '0 12px 44px -14px rgba(0,0,0,0.85), 0 0 0 1px rgba(223,54,64,0.10)',
        }}
        className="flex flex-col items-center gap-1.5 rounded-2xl border border-crimson-dark p-2.5 backdrop-blur-xl"
      >
        <a
          href="/"
          onClick={(e) => onSectionClick(e, 'hero')}
          aria-label={homeLabel}
          className={slot}
        >
          <img
            src="/logo-mark.png"
            alt=""
            aria-hidden="true"
            width={34}
            height={34}
            className="h-[34px] w-[34px] object-contain transition-transform duration-300 group-hover:scale-90"
          />
          <span aria-hidden="true" className={tooltip}>
            Back to top
          </span>
        </a>

        <span aria-hidden="true" className="my-1 h-px w-6 bg-bone/10" />

        {links.map(({ href, label, id }) => {
          const Icon = navIcons[id];
          const isActive = active === id;
          return (
            <a
              key={id}
              href={href}
              onClick={(e) => onSectionClick(e, id)}
              aria-label={label}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                slot,
                'transition-colors duration-200',
                isActive ? 'text-gold-light' : 'text-bone/55 hover:text-gold-light'
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="rail-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-gold/10 ring-1 ring-gold/40"
                />
              )}
              {Icon && <Icon className="relative h-[22px] w-[22px]" strokeWidth={1.75} />}
              <span aria-hidden="true" className={tooltip}>
                {label}
              </span>
            </a>
          );
        })}

        <span aria-hidden="true" className="my-1 h-px w-6 bg-bone/10" />

        <a
          href={cvLink}
          download
          aria-label="Download resume"
          className={cn(slot, ctaGold, 'rounded-lg')}
        >
          <Download className="h-5 w-5" />
          <span aria-hidden="true" className={tooltip}>
            Resume
          </span>
        </a>
      </motion.nav>
    </div>
  );
}
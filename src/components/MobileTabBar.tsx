import { motion } from 'framer-motion';
import { cn } from '../lib/utils';
import { onSectionClick, type SectionId } from '../lib/scroll';
import { navIcons } from './navIcons';

/**
 * Bottom navigation for phones. Replaces the old hamburger menu: the same five destinations and the
 * same scroll-spy state as the top bar (Navbar owns it), one tap away instead of two. Shown below
 * the `md` breakpoint only - from `md` up the top bar and the side rail carry the navigation.
 *
 * Uses the same icons and the same active/inactive colours as the desktop side rail.
 */

export default function MobileTabBar({
  links,
  active,
}: {
  links: { href: string; label: string; id: SectionId }[];
  active: string;
}) {
  return (
    <motion.nav
      aria-label="Sections"
      initial={{ y: 90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: 'rgba(9,6,10,0.94)',
        boxShadow: '0 12px 44px -14px rgba(0,0,0,0.85), 0 0 0 1px rgba(223,54,64,0.10)',
      }}
      // Floats above the phone's home-indicator area when the page reports one (env() is 0 otherwise).
      className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] z-50 grid grid-cols-5 gap-1 rounded-2xl border border-crimson-dark p-1.5 backdrop-blur-xl md:hidden"
    >
      {links.map(({ href, label, id }) => {
        const isActive = active === id;
        const Icon = navIcons[id];
        return (
          <a
            key={id}
            href={href}
            onClick={(e) => onSectionClick(e, id)}
            aria-current={isActive ? 'true' : undefined}
            className={cn(
              'relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1.5 outline-none transition-colors duration-200 [-webkit-tap-highlight-color:transparent] focus-visible:ring-1 focus-visible:ring-gold/60',
              isActive ? 'text-gold-light' : 'text-bone/55 active:text-gold-light'
            )}
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-gold/10 ring-1 ring-gold/40"
              />
            )}
            {Icon && <Icon className="relative h-[22px] w-[22px]" strokeWidth={1.75} />}
            <span className="relative font-sans text-[10px] font-medium leading-none tracking-tight">
              {label}
            </span>
          </a>
        );
      })}
    </motion.nav>
  );
}
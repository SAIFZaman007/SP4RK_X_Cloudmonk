import { Briefcase, History, Layers, Mail, User, type LucideIcon } from 'lucide-react';
import type { SectionId } from '../lib/scroll';

/** One icon per section, shared by the desktop side rail and the phone bottom bar so they always match. */
export const navIcons: Partial<Record<SectionId, LucideIcon>> = {
  about: User,
  services: Layers,
  work: Briefcase,
  experience: History,
  contact: Mail,
};
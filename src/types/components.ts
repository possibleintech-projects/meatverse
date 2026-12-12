import type { ReactNode } from 'react';
import type { MenuCategory, MenuItem, TitleLine } from '@/types/menu';

export type PageWidthProps = {
  children: ReactNode;
  className?: string;
};

export type BackLinkProps = {
  href: string;
  label: string;
  className?: string;
};

export type RevealGroupProps = {
  children: ReactNode;
  className?: string;
};

export type DisplayTitleProps = {
  lines: readonly TitleLine[];
  as?: 'h1' | 'h2';
};

export type OrderButtonProps = {
  className?: string;
  withChevron?: boolean;
  variant?: 'solid' | 'outline';
  size?: 'md' | 'lg';
  onBeforeOpen?: () => void;
};

type Clip = {
  video: string;
  poster: string;
};

export type LoopVideoProps = Clip & {
  alt: string;
  sizes: string;
  className?: string;
};

export type ClipTileProps = {
  clip: Clip;
  label: string;
  alt: string;
  sizes: string;
  className?: string;
  children?: ReactNode;
};

export type PosterLightboxProps = {
  src: string;
  alt: string;
  label: string;
};

export type MenuCardProps = {
  category: MenuCategory;
  compact?: boolean;
};

export type PriceListProps = {
  items: readonly MenuItem[];
  addons?: readonly MenuItem[];
};


export type SurfaceCardProps = {
  children: ReactNode;
  className?: string;
};

export type NavCategory = {
  slug: string;
  name: string;
  photo: string;
};

import { useEffect, ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface ModalPortalProps {
  children: ReactNode;
  onClose?: () => void;
}

/**
 * ModalPortal — renders children into document.body via a React Portal.
 *
 * This escapes any parent stacking context created by CSS `filter`, `transform`,
 * or `will-change` (e.g. the `animate-page-entrance` class uses filter:blur
 * which would otherwise offset `position:fixed` modal overlays).
 *
 * Usage: wrap any modal overlay div with <ModalPortal>.
 */
export function ModalPortal({ children, onClose }: ModalPortalProps) {
  // Lock body scroll while modal is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Close on Escape key
  useEffect(() => {
    if (!onClose) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return createPortal(children, document.body);
}

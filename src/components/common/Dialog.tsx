// src/components/common/Dialog.tsx
import { useEffect, useRef, type ReactNode } from 'react';
import { FiX } from 'react-icons/fi';

interface DialogProps {
  title: string;
  children: ReactNode;
  close: () => void;
  footer?: ReactNode;
}

export function Dialog({ title, children, close, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-label={title} onCancel={close} onClick={event => {
      if (event.target === event.currentTarget) close();
    }}>
      <div className="dialog-content">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <h2>{title}</h2>
          <button className="action" onClick={close} aria-label="Close"><FiX /></button>
        </div>
        <div className="overflow-auto px-5 py-4">{children}</div>
        <div className="flex items-center justify-between gap-2 border-t px-5 py-3">
          <div>{footer}</div>
          <button className="ao3-button-primary" onClick={close}>Done</button>
        </div>
      </div>
    </dialog>
  );
}

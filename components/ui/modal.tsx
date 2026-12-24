"use client";

import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { TagCard } from "./tag-card";

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="m-auto w-[min(32rem,92vw)] bg-transparent p-0 backdrop:bg-[#2f3a40]/40 backdrop:backdrop-blur-[2px]"
    >
      {open && (
        <TagCard className="p-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 className="text-2xl font-bold">{title}</h2>
            <button onClick={onClose} aria-label="Fechar" className="rounded-lg p-1.5 text-ink-soft hover:bg-bench">
              <X size={20} />
            </button>
          </div>
          {children}
        </TagCard>
      )}
    </dialog>
  );
}

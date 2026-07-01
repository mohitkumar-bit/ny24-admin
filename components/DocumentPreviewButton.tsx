"use client";

import { useCallback, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FileImage } from "lucide-react";
import FilePreviewModal from "@/components/FilePreviewModal";

type DocumentPreviewButtonProps = {
  label: string;
  url: string;
};

export default function DocumentPreviewButton({ label, url }: DocumentPreviewButtonProps) {
  const [open, setOpen] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  const updatePreviewPosition = useCallback(() => {
    const el = buttonRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    setCoords({
      top: rect.top - 10,
      left: rect.left + rect.width / 2,
    });
  }, []);

  const showPreview = useCallback(() => {
    updatePreviewPosition();
    setHovering(true);
  }, [updatePreviewPosition]);

  const hidePreview = useCallback(() => {
    setHovering(false);
  }, []);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={showPreview}
        onMouseLeave={hidePreview}
        onFocus={showPreview}
        onBlur={hidePreview}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
      >
        <FileImage className="h-3 w-3" />
        {label}
      </button>

      {hovering &&
        createPortal(
          <div
            className="pointer-events-none fixed z-[100] w-56 -translate-x-1/2 -translate-y-full"
            style={{ top: coords.top, left: coords.left }}
          >
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-2xl ring-1 ring-slate-900/5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${label} preview`}
                className="h-44 w-full object-contain"
              />
            </div>
          </div>,
          document.body
        )}

      <FilePreviewModal open={open} title={label} url={url} onClose={() => setOpen(false)} />
    </>
  );
}

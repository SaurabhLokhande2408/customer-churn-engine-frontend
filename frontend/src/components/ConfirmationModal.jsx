import { useEffect } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';

export default function ConfirmationModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  isLoading = false,
  error = null,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isLoading) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onCancel]);

  if (!isOpen) return null;

  const confirmBtnClasses =
    tone === 'danger'
      ? 'bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-500'
      : tone === 'blue'
      ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
      : 'bg-[#171717] hover:bg-neutral-800 text-white dark:bg-white dark:text-[#171717] dark:hover:bg-neutral-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={() => {
        if (!isLoading) onCancel();
      }}
    >
      <div
        className="animate-modal-in w-full max-w-md rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-xl dark:border-neutral-800 dark:bg-[#141414]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="modal-title"
              className="text-base font-semibold tracking-tight text-[#171717] dark:text-[#F5F5F5]"
            >
              {title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#737373] dark:text-[#A3A3A3]">
              {description}
            </p>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            aria-label="Close modal"
            className="rounded-lg p-1 text-[#A3A3A3] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] disabled:opacity-50 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50/80 px-3 py-2.5 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isLoading}
            onClick={onCancel}
            className="rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-medium text-[#525252] transition-colors hover:bg-[#F5F5F5] hover:text-[#171717] disabled:opacity-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-all active:scale-[0.98] disabled:opacity-60 ${confirmBtnClasses}`}
          >
            {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {error ? 'Retry' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

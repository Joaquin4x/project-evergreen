import { X } from "lucide-react";
import useEscapeKey from "../../hooks/useEscapeKey";

function AdminModal({ isOpen, title, children, onClose }) {
  useEscapeKey(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <>
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar modal"
        className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm"
      />

      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <section className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#C7A15A]/20 bg-[#182018] text-[#F3EFE6] shadow-2xl">
          <header className="flex items-center justify-between border-b border-[#C7A15A]/10 p-6">
            <h2 className="text-2xl font-bold">{title}</h2>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-[#B8B3A7] transition hover:bg-[#101511] hover:text-[#C7A15A]"
            >
              <X size={22} />
            </button>
          </header>

          <div className="p-6">{children}</div>
        </section>
      </div>
    </>
  );
}

export default AdminModal;
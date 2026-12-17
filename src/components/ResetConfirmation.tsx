import { X } from "lucide-react";

interface ResetConfirmationProps { onConfirm: () => void; onCancel: () => void }

export function ResetConfirmation({ onConfirm, onCancel }: ResetConfirmationProps) {
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <button className="modal__close" onClick={onCancel} aria-label="Close">
          <X size={18} />
        </button>
        <h2 className="modal__title">Reset your planner?</h2>
        <p className="modal__copy">This clears your habits and tasks and restores the default preferences.</p>
        <div className="modal__actions">
          <button className="button button--secondary" onClick={onCancel}>
            Cancel
          </button>
          <button className="button button--primary" type="button" onClick={onConfirm}>
            Reset planner
          </button>
        </div>
      </div>
    </div>
  );
}

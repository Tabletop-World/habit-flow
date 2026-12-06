import { X } from "lucide-react";

interface ResetConfirmationProps { onConfirm: () => void; onCancel: () => void }

export function ResetConfirmation({ onConfirm, onCancel }: ResetConfirmationProps) {
  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onCancel} aria-label="Close">
          <X size={18} />
        </button>
        <h2>Reset your planner?</h2>
        <p>This restores sample habits, tasks, and preferences.</p>
        <div className="modal-actions">
          <button className="secondary-button" onClick={onCancel}>
            Cancel
          </button>
          <button className="primary-button" type="button" onClick={onConfirm}>
            Reset planner
          </button>
        </div>
      </div>
    </div>
  );
}

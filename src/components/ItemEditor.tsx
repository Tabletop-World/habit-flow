import { Plus, X } from "lucide-react";

interface ItemEditorProps {
  modal: string;
  draft: string;
  draftNote: string;
  habitIcon: string;
  draftTime: string;
  draftTag: string;
  taskTags: string[];
  creatingTag: boolean;
  newTag: string;
  onDraftChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onHabitIconChange: (value: string) => void;
  onTimeChange: (value: string) => void;
  onTagChange: (value: string) => void;
  onNewTagChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function ItemEditor({
  modal,
  draft,
  draftNote,
  habitIcon,
  draftTime,
  draftTag,
  taskTags,
  creatingTag,
  newTag,
  onDraftChange,
  onNoteChange,
  onHabitIconChange,
  onTimeChange,
  onTagChange,
  onNewTagChange,
  onSave,
  onClose,
}: ItemEditorProps) {
  const isHabit = modal.endsWith("habit");
  const isEditing = modal.startsWith("edit-");
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal"
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} />
        </button>
        <div className="modal-icon">{isHabit ? "🌱" : "✍️"}</div>
        <h2>
          {isEditing ? "Edit" : "New"} {isHabit ? "habit" : "task"}
        </h2>
        <p>
          {isHabit
            ? "Add a small step to your routine."
            : "Write it down and clear your mind."}
        </p>
        <input
          autoFocus
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          placeholder={
            isHabit ? "For example, meditate" : "What needs to be done?"
          }
          maxLength={80}
        />
        {isHabit && (
          <>
            <fieldset className="habit-icon-picker">
              <div className="habit-icon-options">
                {[
                  "✨",
                  "🌱",
                  "💧",
                  "📖",
                  "🏃",
                  "🧘",
                  "💪",
                  "🎨",
                  "🥗",
                  "🌙",
                  "☀️",
                  "🧠",
                ].map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    className={`habit-icon-option ${habitIcon === icon ? "selected" : ""}`}
                    aria-label={`Choose ${icon} icon`}
                    aria-pressed={habitIcon === icon}
                    onClick={() => onHabitIconChange(icon)}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </fieldset>
            <input
              value={draftNote}
              onChange={(event) => onNoteChange(event.target.value)}
              placeholder="Description (optional)"
              maxLength={100}
              aria-label="Habit description (optional)"
            />
          </>
        )}
        {!isHabit && (
          <div className="task-details-fields">
            <label className="task-field">
              <span>Tag</span>
              <select
                className="task-tag-select"
                value={creatingTag ? "__new_tag__" : draftTag}
                onChange={(event) => onTagChange(event.target.value)}
                aria-label="Task tag"
              >
                {taskTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
                <option value="__new_tag__">+ Create new tag</option>
              </select>
              {creatingTag && (
                <input
                  autoFocus
                  value={newTag}
                  onChange={(event) => onNewTagChange(event.target.value)}
                  placeholder="Name your tag"
                  maxLength={24}
                  aria-label="New tag name"
                />
              )}
            </label>
            <label className="task-field">
              <span>Time</span>
              <input
                type="time"
                value={draftTime}
                onChange={(event) => onTimeChange(event.target.value)}
                aria-label="Task time"
              />
            </label>
          </div>
        )}
        <button className="primary-button" type="submit">
          {isEditing ? (
            "Save changes"
          ) : (
            <>
              <Plus size={16} /> Add
            </>
          )}
        </button>
      </form>
    </div>
  );
}

import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import type { Task } from "../models.ts";

interface TasksPanelProps {
  tasks: Task[];
  visibleTasks: Task[];
  filter: "All" | "Active" | "Completed";
  onFilterChange: (filter: "All" | "Active" | "Completed") => void;
  onToggleTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onClearCompleted: () => void;
  onAddTask: () => void;
}

export function TasksPanel({
  tasks,
  visibleTasks,
  filter,
  onFilterChange,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onClearCompleted,
  onAddTask,
}: TasksPanelProps) {
  const activeCount = tasks.filter((task) => !task.done).length;
  return (
    <section className="panel tasks-panel">
      <div className="panel-head">
        <div>
          <div className="title-line">
            <h2>To-do list</h2>
            <span className="pill">{activeCount} left</span>
          </div>
          <p>Make space for what matters</p>
        </div>
        <button
          className="more-button"
          aria-label="Clear completed tasks"
          title="Clear completed tasks"
          onClick={onClearCompleted}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <div className="task-filters">
        {(["All", "Active", "Completed"] as const).map((option) => (
          <button
            key={option}
            className={filter === option ? "active" : ""}
            onClick={() => onFilterChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="task-list">
        {visibleTasks.length ? (
          visibleTasks.map((task) => (
            <div
              className={`task-row ${task.done ? "task-done" : ""}`}
              key={task.id}
            >
              <button
                className={`task-check ${task.done ? "done" : ""}`}
                onClick={() => onToggleTask(task)}
                aria-label={
                  task.done ? "Mark task active" : "Mark task complete"
                }
              >
                {task.done && <Check size={13} />}
              </button>
              <div className="task-copy">
                <b>{task.title}</b>
                <span>
                  {task.time && (
                    <>
                      <span className="task-time">◷ {task.time}</span>
                      <i />{" "}
                    </>
                  )}
                  {task.tag}
                </span>
              </div>
              <button
                className="task-edit-button"
                aria-label={`Edit task ${task.title}`}
                title="Edit task"
                onClick={() => onEditTask(task)}
              >
                <Pencil size={14} />
              </button>
              <button
                className="task-more"
                aria-label={`Delete ${task.title}`}
                title="Delete task"
                onClick={() => onDeleteTask(task)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        ) : (
          <div className="empty-state">Nothing here yet 🌱</div>
        )}
      </div>
      <button className="add-task" onClick={onAddTask}>
        <Plus size={16} /> Add a task
      </button>
    </section>
  );
}

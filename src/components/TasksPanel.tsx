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
    <section className="panel panel--tasks">
      <div className="panel__head">
        <div>
          <div className="panel__title-line">
            <h2 className="panel__title">To-do list</h2>
            <span className="panel__count">{activeCount} left</span>
          </div>
          <p className="panel__summary">Make space for what matters</p>
        </div>
        <button
          className="icon-overflow"
          aria-label="Clear completed tasks"
          title="Clear completed tasks"
          onClick={onClearCompleted}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <div className="task-filter">
        {(["All", "Active", "Completed"] as const).map((option) => (
          <button
            key={option}
            className={`task-filter__button ${filter === option ? "task-filter__button--active" : ""}`}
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
              className={`task-list__row ${task.done ? "task-list__row--complete" : ""}`}
              key={task.id}
            >
              <button
                className={`task-list__check ${task.done ? "task-list__check--complete" : ""}`}
                onClick={() => onToggleTask(task)}
                aria-label={
                  task.done ? "Mark task active" : "Mark task complete"
                }
              >
                {task.done && <Check size={13} />}
              </button>
              <div className="task-list__copy">
                <b>{task.title}</b>
                <span>
                  {task.time && (
                    <>
                      <span className="task-list__time">◷ {task.time}</span>
                      <i />{" "}
                    </>
                  )}
                  {task.tag}
                </span>
              </div>
              <button
                className="task-list__edit"
                aria-label={`Edit task ${task.title}`}
                title="Edit task"
                onClick={() => onEditTask(task)}
              >
                <Pencil size={14} />
              </button>
              <button
                className="task-list__more"
                aria-label={`Delete ${task.title}`}
                title="Delete task"
                onClick={() => onDeleteTask(task)}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        ) : (
          <div className="task-list__empty">Nothing here yet 🌱</div>
        )}
      </div>
      <button className="task-list__add" onClick={onAddTask}>
        <Plus size={16} /> Add a task
      </button>
    </section>
  );
}

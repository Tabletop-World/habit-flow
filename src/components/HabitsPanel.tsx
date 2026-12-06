import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { Habit } from "../models.ts";

interface HabitsPanelProps {
  habits: Habit[];
  weekDates: Date[];
  weekdayLabels: string[];
  todayIndex: number;
  onChangeWeek: (offset: number) => void;
  onToggleHabit: (habit: Habit, day: Date) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habit: Habit) => void;
  onAddHabit: () => void;
}

export function HabitsPanel({
  habits,
  weekDates,
  weekdayLabels,
  todayIndex,
  onChangeWeek,
  onToggleHabit,
  onEditHabit,
  onDeleteHabit,
  onAddHabit,
}: HabitsPanelProps) {
  return (
    <section className="panel habits-panel">
      <div className="panel-head">
        <div>
          <div className="title-line">
            <h2>My habits</h2>
            <span className="pill">{habits.length}</span>
          </div>
          <p>Keep a steady rhythm each week</p>
        </div>
        <div className="habit-heading-actions">
          <div className="date-controls">
            <button className="today-button" onClick={() => onChangeWeek(0)}>
              <CalendarDays size={16} /> Today
            </button>
            <button
              className="icon-button"
              aria-label="Previous week"
              onClick={() => onChangeWeek(-1)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className="icon-button"
              aria-label="Next week"
              onClick={() => onChangeWeek(1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
      <div className="week-head">
        <span className="week-caption">THIS WEEK</span>
        {weekDates.map((day, index) => (
          <div
            key={day.toISOString()}
            className={`day-head ${index === todayIndex ? "current" : ""}`}
          >
            <span>{weekdayLabels[index]}</span>
            <b>{day.getDate()}</b>
          </div>
        ))}
        <span />
      </div>
      <div className="habit-list">
        {habits.map((habit) => (
          <div className="habit-row" key={habit.id}>
            <div className="habit-info">
              <span
                className="habit-emoji"
                style={{ background: `${habit.color}20` }}
              >
                {habit.icon}
              </span>
              <div className="habit-title-copy">
                <b>{habit.title}</b>
                {habit.note && <small>{habit.note}</small>}
              </div>
              <div className="habit-actions">
                <button
                  type="button"
                  className="item-edit-button"
                  aria-label={`Edit habit ${habit.title}`}
                  title="Edit habit"
                  onClick={() => onEditHabit(habit)}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  className="item-delete-button"
                  aria-label={`Delete habit ${habit.title}`}
                  title="Delete habit"
                  onClick={() => onDeleteHabit(habit)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div className="habit-days">
              {weekDates.map((day, index) => {
                const complete = habit.isCompleteOn(day);
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => onToggleHabit(habit, day)}
                    className={`habit-check ${complete ? "checked" : ""} ${index === todayIndex ? "today-check" : ""}`}
                    aria-label={`${habit.title}, ${weekdayLabels[index]} ${day.getDate()}`}
                  >
                    {complete ? (
                      <Check size={13} />
                    ) : (
                      <span className="empty-dot" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="habit-streak">
              <Flame size={14} />
              {habit.getStreak()}
            </div>
          </div>
        ))}
      </div>
      <button className="add-habit" onClick={onAddHabit}>
        <Plus size={16} />
        Add a habit
      </button>
    </section>
  );
}

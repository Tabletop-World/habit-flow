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
    <section className="panel panel--habits">
      <div className="panel__head">
        <div>
          <div className="panel__title-line">
            <h2 className="panel__title">My habits</h2>
            <span className="panel__count">{habits.length}</span>
          </div>
          <p className="panel__summary">Keep a steady rhythm each week</p>
        </div>
        <div className="habit-toolbar">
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
      <div className="week-grid__head">
        <span className="week-grid__caption">THIS WEEK</span>
        {weekDates.map((day, index) => (
          <div
            key={day.toISOString()}
            className={`week-grid__day ${index === todayIndex ? "week-grid__day--today" : ""}`}
          >
            <span>{weekdayLabels[index]}</span>
            <b>{day.getDate()}</b>
          </div>
        ))}
        <span />
      </div>
      <div className="habit-list">
        {habits.map((habit) => (
          <div className="habit-list__row" key={habit.id}>
            <div className="habit-list__info">
              <span
                className="habit-list__icon"
                style={{ background: `${habit.color}20` }}
              >
                {habit.icon}
              </span>
              <div className="habit-list__copy">
                <b>{habit.title}</b>
                {habit.note && <small>{habit.note}</small>}
              </div>
              <div className="habit-list__actions">
                <button
                  type="button"
                  className="habit-list__edit"
                  aria-label={`Edit habit ${habit.title}`}
                  title="Edit habit"
                  onClick={() => onEditHabit(habit)}
                >
                  <Pencil size={14} />
                </button>
                <button
                  type="button"
                  className="habit-list__delete"
                  aria-label={`Delete habit ${habit.title}`}
                  title="Delete habit"
                  onClick={() => onDeleteHabit(habit)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div className="habit-list__days">
              {weekDates.map((day, index) => {
                const complete = habit.isCompleteOn(day);
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => onToggleHabit(habit, day)}
                    className={`habit-list__check ${complete ? "habit-list__check--complete" : ""} ${index === todayIndex ? "habit-list__check--today" : ""}`}
                    aria-label={`${habit.title}, ${weekdayLabels[index]} ${day.getDate()}`}
                  >
                    {complete ? (
                      <Check size={13} />
                    ) : (
                      <span className="week-grid__empty" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="habit-list__streak">
              <Flame size={14} />
              {habit.getStreak()}
            </div>
          </div>
        ))}
      </div>
      <button className="habit-list__add" onClick={onAddHabit}>
        <Plus size={16} />
        Add a habit
      </button>
    </section>
  );
}

/** Data saved for a habit. `days` is accepted only for older saved data. */
export interface HabitData {
  id: number | string;
  title: string;
  note?: string;
  icon?: string;
  color?: string;
  completionDates?: string[];
  days?: boolean[];
}

export interface TaskData {
  id: number | string;
  title: string;
  time: string;
  tag: string;
  done: boolean;
}

export type WeekStartsOn = "Monday" | "Sunday";

export const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export function getWeekDates(date: Date, startsOn: WeekStartsOn = "Monday"): Date[] {
  const firstDay = new Date(date);
  const startOffset = startsOn === "Monday" ? 6 : 0;
  const daysSinceWeekStart = (firstDay.getDay() + startOffset) % 7;
  firstDay.setDate(firstDay.getDate() - daysSinceWeekStart);

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(firstDay);
    day.setDate(firstDay.getDate() + index);
    return day;
  });
}

export class Habit implements HabitData {
  id: number | string;
  title: string;
  note: string;
  icon: string;
  color: string;
  completionDates: string[];

  constructor(data: HabitData) {
    this.id = data.id;
    this.title = data.title;
    this.note = data.note ?? "";
    this.icon = data.icon ?? "✨";
    this.color = data.color ?? "#8fae8c";
    this.completionDates = data.completionDates ?? this.convertLegacyDays(data.days);
  }

  private convertLegacyDays(legacyDays: boolean[] = []): string[] {
    const currentWeek = getWeekDates(new Date(), "Monday");
    return legacyDays.flatMap((isComplete, index) =>
      isComplete && currentWeek[index] ? [toDateKey(currentWeek[index])] : [],
    );
  }

  isCompleteOn(date: Date): boolean {
    return this.completionDates.includes(toDateKey(date));
  }

  toggleCompletion(date: Date): Habit {
    const dateKey = toDateKey(date);
    const updatedDates = new Set(this.completionDates);
    if (updatedDates.has(dateKey)) updatedDates.delete(dateKey);
    else updatedDates.add(dateKey);
    return new Habit({ ...this, completionDates: [...updatedDates].sort() });
  }

  getStreak(referenceDate = new Date()): number {
    const completedDates = new Set(this.completionDates);
    const cursor = new Date(referenceDate);
    cursor.setHours(0, 0, 0, 0);
    // Keep yesterday's streak visible until today's check-in is recorded.
    if (!completedDates.has(toDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (completedDates.has(toDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }
}

export class Task implements TaskData {
  id: number | string;
  title: string;
  time: string;
  tag: string;
  done: boolean;

  constructor(data: TaskData) {
    this.id = data.id;
    this.title = data.title;
    this.time = data.time;
    this.tag = data.tag;
    this.done = data.done;
  }

  toggleComplete(): Task {
    return new Task({ ...this, done: !this.done });
  }
}

/** Typed boundary around localStorage; invalid or outdated entries use defaults. */
export class PlannerStorage {
  static load<TData, TModel>(
    key: string,
    fallback: TData[],
    Model: new (data: TData) => TModel,
  ): TModel[] {
    try {
      const savedItems: unknown = JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
      if (!Array.isArray(savedItems)) throw new Error("Saved data must be a list");
      return savedItems.map((item) => new Model(item as TData));
    } catch {
      return fallback.map((item) => new Model(item));
    }
  }

  static save<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

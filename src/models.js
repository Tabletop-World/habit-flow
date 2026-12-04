const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getWeekDates(date, startsOn = "Monday") {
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

export class Habit {
  constructor(data) {
    Object.assign(this, data);
    this.completionDates =
      data.completionDates ?? this.convertLegacyDays(data.days);
  }

  convertLegacyDays(legacyDays = []) {
    if (!legacyDays.length) return [];

    const currentWeek = getWeekDates(new Date(), "Monday");
    return legacyDays.flatMap((isComplete, index) =>
      isComplete ? [toDateKey(currentWeek[index])] : [],
    );
  }

  isCompleteOn(date) {
    return this.completionDates.includes(toDateKey(date));
  }

  toggleCompletion(date) {
    const dateKey = toDateKey(date);
    const updatedDates = new Set(this.completionDates);

    if (updatedDates.has(dateKey)) {
      updatedDates.delete(dateKey);
    } else {
      updatedDates.add(dateKey);
    }

    return new Habit({ ...this, completionDates: [...updatedDates].sort() });
  }

  getStreak(referenceDate = new Date()) {
    const completedDates = new Set(this.completionDates);
    const cursor = new Date(referenceDate);
    cursor.setHours(0, 0, 0, 0);

    // Keep yesterday's streak visible until today's check-in is recorded.
    if (!completedDates.has(toDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    let streak = 0;
    while (completedDates.has(toDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  }
}

export class Task {
  constructor(data) {
    Object.assign(this, data);
  }

  toggleComplete() {
    return new Task({ ...this, done: !this.done });
  }
}

export class PlannerStorage {
  static load(key, fallback, Model) {
    try {
      const savedItems = JSON.parse(localStorage.getItem(key)) ?? fallback;
      return savedItems.map((item) => new Model(item));
    } catch {
      return fallback.map((item) => new Model(item));
    }
  }

  static save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

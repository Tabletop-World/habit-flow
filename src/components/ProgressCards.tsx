import { Activity, CheckCheck, Flame, Target } from "lucide-react";

interface ProgressCardsProps {
  progress: number;
  completedHabits: number;
  totalHabits: number;
  completedTasks: number;
  totalTasks: number;
  bestStreak: number;
}

export function ProgressCards({
  progress,
  completedHabits,
  totalHabits,
  completedTasks,
  totalTasks,
  bestStreak,
}: ProgressCardsProps) {
  return (
    <section className="stats">
      <div className="stat-card">
        <div className="stat-card__top">
          <span>Today's progress</span>
          <span className="stat-card__icon stat-card__icon--green">
            <Activity size={17} />
          </span>
        </div>
        <div className="stat-card__value">
          {progress}
          <small>%</small>
        </div>
        <div className="progress-bar">
          <i style={{ width: `${progress}%` }} />
        </div>
        <div className="stat-card__note">of today’s habits and tasks complete</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__top">
          <span>Habits completed</span>
          <span className="stat-card__icon stat-card__icon--peach">
            <Target size={17} />
          </span>
        </div>
        <div className="stat-card__value">
          {completedHabits}
          <small> / {totalHabits}</small>
        </div>
        <div className="stat-card__note">checked off today</div>
      </div>
      <div className="stat-card">
        <div className="stat-card__top">
          <span>Tasks completed</span>
          <span className="stat-card__icon stat-card__icon--sand">
            <CheckCheck size={17} />
          </span>
        </div>
        <div className="stat-card__value">
          {completedTasks}
          <small> / {totalTasks}</small>
        </div>
        <div className="stat-card__note">finished today</div>
      </div>
      <div className="stat-card stat-card--streak">
        <div className="stat-card__top">
          <span>Best streak</span>
          <Flame size={18} className="stat-card__flame" />
        </div>
        <div className="stat-card__value">
          {bestStreak} <small>days</small>
        </div>
        <div className="stat-card__note">your longest run</div>
      </div>
    </section>
  );
}

/** Settings controls report changes through callbacks; App owns persistence. */

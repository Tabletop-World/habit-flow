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
    <section className="stats-grid">
      <div className="stat-card progress-stat">
        <div className="stat-top">
          <span>Today's progress</span>
          <span className="stat-icon green">
            <Activity size={17} />
          </span>
        </div>
        <div className="stat-value">
          {progress}
          <small>%</small>
        </div>
        <div className="progress-track">
          <i style={{ width: `${progress}%` }} />
        </div>
        <div className="stat-foot">You are moving in the right direction</div>
      </div>
      <div className="stat-card">
        <div className="stat-top">
          <span>Habits completed</span>
          <span className="stat-icon peach">
            <Target size={17} />
          </span>
        </div>
        <div className="stat-value">
          {completedHabits}
          <small> / {totalHabits}</small>
        </div>
        <div className="stat-foot">Keep building your routine</div>
      </div>
      <div className="stat-card">
        <div className="stat-top">
          <span>Tasks completed</span>
          <span className="stat-icon lilac">
            <CheckCheck size={17} />
          </span>
        </div>
        <div className="stat-value">
          {completedTasks}
          <small> / {totalTasks}</small>
        </div>
        <div className="stat-foot">One step at a time</div>
      </div>
      <div className="streak-card">
        <div className="flame-bg">✦</div>
        <div className="stat-top">
          <span>Best streak</span>
          <Flame size={18} className="flame" />
        </div>
        <div className="stat-value">
          {bestStreak} <small>days</small>
        </div>
        <div className="stat-foot">Keep showing up for yourself</div>
      </div>
    </section>
  );
}

/** Settings controls report changes through callbacks; App owns persistence. */

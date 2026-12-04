import { Download, Moon, RotateCcw, Sun } from "lucide-react";

export function SettingsPanel({
  settings,
  onSettingsChange,
  onExport,
  onReset,
}) {
  return (
    <section className="panel settings-panel">
      <div className="panel-head">
        <div>
          <h2>Settings</h2>
          <p>Make your planner work for you</p>
        </div>
      </div>
      <div className="setting-row">
        <div>
          <b>Week starts on</b>
          <small>Choose the first day in your weekly view</small>
        </div>
        <select
          value={settings.weekStarts}
          onChange={(event) =>
            onSettingsChange({ ...settings, weekStarts: event.target.value })
          }
        >
          <option>Monday</option>
          <option>Sunday</option>
        </select>
      </div>
      <div className="setting-row">
        <div>
          <b>Appearance</b>
          <small>{settings.dark ? "Dark" : "Light"} theme</small>
        </div>
        <button
          className="secondary-button"
          onClick={() =>
            onSettingsChange({ ...settings, dark: !settings.dark })
          }
        >
          {settings.dark ? <Sun size={16} /> : <Moon size={16} />}{" "}
          {settings.dark ? "Light mode" : "Dark mode"}
        </button>
      </div>
      <div className="setting-row">
        <div>
          <b>Back up your data</b>
          <small>Download habits, tasks, and preferences</small>
        </div>
        <button className="secondary-button" onClick={onExport}>
          <Download size={16} /> Export
        </button>
      </div>
      <div className="setting-row">
        <div>
          <b>Reset planner</b>
          <small>Restore sample habits and tasks</small>
        </div>
        <button className="secondary-button" onClick={onReset}>
          <RotateCcw size={16} /> Reset data
        </button>
      </div>
    </section>
  );
}

/** Weekly habits table. Habit methods keep date and streak rules out of the UI. */

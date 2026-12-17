import { useRef } from "react";
import { Download, LogOut, Moon, RotateCcw, Sun, Upload } from "lucide-react";

interface Settings {
  weekStarts: "Monday" | "Sunday";
  dark: boolean;
}

interface SettingsPanelProps {
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  onSignOut: () => void;
  accountEmail: string;
}

export function SettingsPanel({
  settings,
  onSettingsChange,
  onExport,
  onImport,
  onReset,
  onSignOut,
  accountEmail,
}: SettingsPanelProps) {
  const importInput = useRef<HTMLInputElement>(null);

  return (
    <section className="panel panel--settings">
      <div className="panel__head">
        <div>
          <h2 className="panel__title">Settings</h2>
          <p className="panel__summary">Make your planner work for you</p>
        </div>
      </div>
      <div className="settings__row">
        <div>
          <b>Account</b>
          <small>{accountEmail}</small>
        </div>
        <button className="button button--secondary" onClick={onSignOut}>
          <LogOut size={16} /> Sign out
        </button>
      </div>
      <div className="settings__row">
        <div>
          <b>Week starts on</b>
          <small>Choose the first day in your weekly view</small>
        </div>
        <select
          value={settings.weekStarts}
          onChange={(event) =>
            onSettingsChange({ ...settings, weekStarts: event.target.value as Settings["weekStarts"] })
          }
        >
          <option>Monday</option>
          <option>Sunday</option>
        </select>
      </div>
      <div className="settings__row">
        <div>
          <b>Appearance</b>
          <small>{settings.dark ? "Dark" : "Light"} theme</small>
        </div>
        <button
          className="button button--secondary"
          onClick={() =>
            onSettingsChange({ ...settings, dark: !settings.dark })
          }
        >
          {settings.dark ? <Sun size={16} /> : <Moon size={16} />}{" "}
          {settings.dark ? "Light mode" : "Dark mode"}
        </button>
      </div>
      <div className="settings__row settings__row--backup">
        <div>
          <b>Back up your data</b>
          <small>Import or download your habits, tasks, and preferences</small>
        </div>
        <div className="settings__backup-actions">
          <input
            ref={importInput}
            className="settings__file-input"
            type="file"
            accept=".json,application/json"
            aria-label="Choose a Rhythm backup file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onImport(file);
              event.target.value = "";
            }}
          />
          <button
            className="button button--secondary"
            onClick={() => importInput.current?.click()}
          >
            <Upload size={16} /> Import
          </button>
          <button className="button button--secondary" onClick={onExport}>
            <Download size={16} /> Export
          </button>
        </div>
      </div>
      <div className="settings__row">
        <div>
          <b>Reset planner</b>
          <small>Clear habits and tasks; restore default preferences</small>
        </div>
        <button className="button button--secondary" onClick={onReset}>
          <RotateCcw size={16} /> Reset data
        </button>
      </div>
    </section>
  );
}

/** Weekly habits table. Habit methods keep date and streak rules out of the UI. */

import { useEffect, useMemo, useRef, useState } from "react";
import { Habit, Task, getWeekDates, type TaskData, type WeekStartsOn } from "./models.ts";
import { HabitsPanel } from "./components/HabitsPanel.tsx";
import { ItemEditor } from "./components/ItemEditor.tsx";
import { ProgressCards } from "./components/ProgressCards.tsx";
import { ResetConfirmation } from "./components/ResetConfirmation.tsx";
import { Sidebar } from "./components/Sidebar.tsx";
import { SettingsPanel } from "./components/SettingsPanel.tsx";
import { TasksPanel } from "./components/TasksPanel.tsx";
import { Toast } from "./components/Toast.tsx";
import { TopBar } from "./components/TopBar.tsx";
import { WelcomeHeader } from "./components/WelcomeHeader.tsx";
import { useCallback } from "react";

const TOKEN_KEY = "rhythm-token";
const GUEST_HABITS_KEY = "rhythm-habits";
const GUEST_TASKS_KEY = "rhythm-tasks";
async function api(path: string, init: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const response = await fetch(`/api${path}`, { ...init, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers } });
  if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error ?? "Request failed");
  return response.status === 204 ? null : response.json();
}
const SAMPLE_HABITS = [
  {
    id: 1,
    title: "Morning stretch",
    note: "10 minutes for yourself",
    icon: "☀️",
    color: "#f4a956",
    completionDates: [],
  },
  {
    id: 2,
    title: "Read a book",
    note: "At least 20 pages",
    icon: "📖",
    color: "#a18cdb",
    completionDates: [],
  },
  {
    id: 3,
    title: "Drink 2L of water",
    note: "One glass at a time",
    icon: "💧",
    color: "#6dadda",
    completionDates: [],
  },
  {
    id: 4,
    title: "Phone-free morning",
    note: "First 30 minutes",
    icon: "🌿",
    color: "#7fa98a",
    completionDates: [],
  },
];

const SAMPLE_TASKS: TaskData[] = [
  {
    id: 1,
    title: "Prepare presentation",
    time: "10:30",
    tag: "Work",
    done: false,
  },
  {
    id: 2,
    title: "Pick up parcel",
    time: "13:00",
    tag: "Personal",
    done: false,
  },
  {
    id: 3,
    title: "Buy groceries for dinner",
    time: "17:30",
    tag: "Personal",
    done: false,
  },
  { id: 4, title: "Reply to a message", time: "", tag: "Work", done: true },
];

const DEFAULT_SETTINGS: { weekStarts: WeekStartsOn; dark: boolean } = {
  weekStarts: "Monday",
  dark: true,
};
const DEFAULT_TAGS = ["Work", "Personal"];

function readLocalSetting<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function readGuestList<T>(key: string): T[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(data) ? data as T[] : [];
  } catch {
    return [];
  }
}

/** App owns application state and composes focused, presentational components. */
export default function App() {
  const [user, setUser] = useState<{id:string;email:string}|null>(null);
  const [authMode, setAuthMode] = useState<"login"|"register">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [habits, setHabits] = useState<Habit[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskTags, setTaskTags] = useState<string[]>(DEFAULT_TAGS);
  const [settings, setSettings] = useState<{ weekStarts: "Monday" | "Sunday"; dark: boolean }>(() =>
    readLocalSetting("rhythm-settings", DEFAULT_SETTINGS),
  );

  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewedDate, setViewedDate] = useState(() => new Date());
  const [taskFilter, setTaskFilter] = useState<"All" | "Active" | "Completed">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchClosing, setSearchClosing] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const [modal, setModal] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftHabitIcon, setDraftHabitIcon] = useState("✨");
  const [draftTime, setDraftTime] = useState("");
  const [draftTag, setDraftTag] = useState("Personal");
  const [creatingTag, setCreatingTag] = useState(false);
  const [newTag, setNewTag] = useState("");

  // Keep the mobile drawer modal-like: Escape closes it and the page cannot scroll behind it.
  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key === "Escape") setMobileMenuOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let active = true;
    if (!token) { setUser(null); setReady(true); return; }
    Promise.all([api("/auth/me"), api("/habits"), api("/tasks")]).then(([me, remoteHabits, remoteTasks]) => {
      if (!active) return;
      setUser(me); setHabits(remoteHabits.map((h) => new Habit(h))); setTasks(remoteTasks.map((t) => new Task(t))); setReady(true);
    }).catch(() => { localStorage.removeItem(TOKEN_KEY); setToken(null); setReady(true); });
    return () => { active = false; };
  }, [token]);
  const syncData = useCallback(async () => {
    if (!token || !ready || !user) return;
    try { await api("/sync/import", { method: "POST", body: JSON.stringify({ habits, tasks }) }); }
    catch { showToast("Could not save your changes"); }
  }, [token, ready, user, habits, tasks]);
  useEffect(() => { void syncData(); }, [syncData]);
  useEffect(() => {
    if (user) localStorage.setItem("rhythm-settings", JSON.stringify(settings));
    document.documentElement.dataset.theme = settings.dark ? "dark" : "light";
  }, [settings, user]);

  async function submitAuth(event: React.FormEvent) {
    event.preventDefault(); setAuthError("");
    try {
      const registering = authMode === "register";
      const result = await api(`/auth/${registering ? "register" : "login"}`, { method: "POST", body: JSON.stringify({ email: authEmail, password: authPassword }) });
      localStorage.setItem(TOKEN_KEY, result.token);
      if (registering) {
        const guestHabits = readGuestList(GUEST_HABITS_KEY);
        const guestTasks = readGuestList(GUEST_TASKS_KEY);
        const importHabits = guestHabits.length ? guestHabits : SAMPLE_HABITS;
        const importTasks = guestTasks.length ? guestTasks : SAMPLE_TASKS;
        const response = await fetch("/api/sync/import", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${result.token}` }, body: JSON.stringify({ habits: importHabits, tasks: importTasks }) });
        if (!response.ok) throw new Error("Account created, but starter data could not be imported. Sign in again to continue.");
        localStorage.removeItem(GUEST_HABITS_KEY);
        localStorage.removeItem(GUEST_TASKS_KEY);
      }
      setUser(result.user); setToken(result.token); setReady(false);
    } catch (error) { setAuthError(error instanceof Error ? error.message : "Unable to sign in"); }
  }

  function signOut() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(GUEST_HABITS_KEY);
    localStorage.removeItem(GUEST_TASKS_KEY);
    localStorage.removeItem("rhythm-task-tags");
    localStorage.removeItem("rhythm-settings");
    setHabits([]);
    setTasks([]);
    setTaskTags(DEFAULT_TAGS);
    setSettings(DEFAULT_SETTINGS);
    setUser(null);
    setAuthMode("login");
    setAuthError("");
    setAuthPassword("");
    setToken(null);
    setReady(true);
  }

  // Older tasks may have tags that were not yet saved in the tag collection.
  useEffect(() => {
    const knownTags = new Set(taskTags.map((tag) => tag.toLowerCase()));
    const missingTags = tasks
      .map((task) => task.tag)
      .filter((tag) => tag && !knownTags.has(tag.toLowerCase()));
    if (missingTags.length) {
      setTaskTags((currentTags) => [...currentTags, ...new Set(missingTags)]);
    }
  }, [tasks]);

  const today = new Date();
  const weekDates = getWeekDates(viewedDate, settings.weekStarts);
  const weekdayLabels = weekDates.map((day) =>
    new Intl.DateTimeFormat("en-US", { weekday: "short" })
      .format(day)
      .toUpperCase(),
  );
  const todayIndex = weekDates.findIndex(
    (day) => day.toDateString() === today.toDateString(),
  );
  const completedHabits = habits.filter((habit) =>
    habit.isCompleteOn(today),
  ).length;
  const completedTasks = tasks.filter((task) => task.done).length;
  const totalItems = habits.length + tasks.length;
  const progress = totalItems
    ? Math.round(((completedHabits + completedTasks) / totalItems) * 100)
    : 0;
  const bestStreak = Math.max(0, ...habits.map((habit) => habit.getStreak()));
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(today);
  const visibleTasks = useMemo(() => {
    const normalizedQuery = searchQuery.toLowerCase();
    return tasks.filter((task) => {
      const matchesFilter =
        taskFilter === "All" ||
        (taskFilter === "Completed" ? task.done : !task.done);
      return (
        matchesFilter && task.title.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [tasks, taskFilter, searchQuery]);

  const toastTimeout = useRef<number | undefined>(undefined);
  function showToast(message: string) {
    setToastMessage(message);
    window.clearTimeout(toastTimeout.current);
    toastTimeout.current = window.setTimeout(() => setToastMessage(""), 2200);
  }

  function navigateTo(page) {
    setActivePage(page);
    setMobileMenuOpen(false);
  }

  function closeSearch() {
    if (!searchOpen || searchClosing) return;
    setSearchClosing(true);
    window.setTimeout(() => {
      setSearchOpen(false);
      setSearchClosing(false);
      setSearchQuery("");
    }, 190);
  }

  function toggleSearch() {
    if (searchOpen) {
      closeSearch();
      return;
    }
    setSearchClosing(false);
    setSearchOpen(true);
  }

  function openHabitEditor(habit: Habit | null = null) {
    setDraftTitle(habit?.title ?? "");
    setDraftDescription(habit?.note ?? "");
    setDraftHabitIcon(habit?.icon ?? "✨");
    setEditingId(habit?.id ?? null);
    setModal(habit ? "edit-habit" : "habit");
  }

  function openTaskEditor(task: Task | null = null) {
    setDraftTitle(task?.title ?? "");
    setDraftTime(task?.time ?? "");
    setDraftTag(task?.tag ?? "Personal");
    setCreatingTag(false);
    setNewTag("");
    setEditingId(task?.id ?? null);
    setModal(task ? "edit-task" : "task");
  }

  function closeEditor() {
    setModal("");
    setEditingId(null);
  }

  function saveItem() {
    const title = draftTitle.trim();
    if (!title) return;

    const isHabit = modal.endsWith("habit");
    const isEditing = modal.startsWith("edit-");

    if (isHabit) {
      const note = draftDescription.trim();
      const icon = draftHabitIcon.trim() || "✨";
      if (isEditing) {
        setHabits((items) =>
          items.map((habit) =>
            habit.id === editingId
              ? new Habit({ ...habit, title, note, icon })
              : habit,
          ),
        );
      } else {
        setHabits((items) => [
          ...items,
          new Habit({
            id: Date.now(),
            title,
            note,
            icon,
            color: "#8fae8c",
            completionDates: [],
          }),
        ]);
      }
    } else {
      const tag = creatingTag ? newTag.trim() : draftTag;
      if (!tag) return;

      if (isEditing) {
        setTasks((items) =>
          items.map((task) =>
            task.id === editingId
              ? new Task({ ...task, title, time: draftTime, tag })
              : task,
          ),
        );
      } else {
        setTasks((items) => [
          ...items,
          new Task({
            id: Date.now(),
            title,
            time: draftTime,
            tag,
            done: false,
          }),
        ]);
      }
      setTaskTags((tags) =>
        tags.some(
          (existingTag) => existingTag.toLowerCase() === tag.toLowerCase(),
        )
          ? tags
          : [...tags, tag],
      );
    }

    showToast(
      `${isHabit ? "Habit" : "Task"} ${isEditing ? "updated" : "added"}`,
    );
    setDraftTitle("");
    setDraftDescription("");
    setDraftTime("");
    setDraftTag("Personal");
    setCreatingTag(false);
    setNewTag("");
    closeEditor();
  }

  function exportData() {
    const backup = new Blob(
      [JSON.stringify({ habits, tasks, taskTags, settings }, null, 2)],
      {
        type: "application/json",
      },
    );
    const downloadUrl = URL.createObjectURL(backup);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "rhythm-backup.json";
    link.click();
    URL.revokeObjectURL(downloadUrl);
    showToast("Backup downloaded");
  }

  async function importData(file) {
    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Backup file is too large");
      }

      const backup = JSON.parse(await file.text());
      if (
        !backup ||
        typeof backup !== "object" ||
        !Array.isArray(backup.habits) ||
        !Array.isArray(backup.tasks)
      ) {
        throw new Error("Invalid backup format");
      }

      const importedHabits = backup.habits.map((item, index) => {
        if (!item || typeof item !== "object" || typeof item.title !== "string" || !item.title.trim()) {
          throw new Error("Invalid habit in backup");
        }

        return new Habit({
          id: item.id ?? `imported-habit-${index}`,
          title: item.title.trim().slice(0, 80),
          note: typeof item.note === "string" ? item.note.slice(0, 100) : "",
          icon: typeof item.icon === "string" && item.icon ? item.icon.slice(0, 8) : "✨",
          color: typeof item.color === "string" && /^#[\da-f]{6}$/i.test(item.color)
            ? item.color
            : "#8fae8c",
          completionDates: Array.isArray(item.completionDates)
            ? item.completionDates.filter((date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date))
            : [],
        });
      });

      const importedTasks = backup.tasks.map((item, index) => {
        if (!item || typeof item !== "object" || typeof item.title !== "string" || !item.title.trim()) {
          throw new Error("Invalid task in backup");
        }

        return new Task({
          id: item.id ?? `imported-task-${index}`,
          title: item.title.trim().slice(0, 80),
          time: typeof item.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)
            ? item.time
            : "",
          tag: typeof item.tag === "string" && item.tag.trim() ? item.tag.trim().slice(0, 24) : "Personal",
          done: item.done === true,
        });
      });

      const importedTags = Array.isArray(backup.taskTags)
        ? backup.taskTags.filter((tag) => typeof tag === "string" && tag.trim()).map((tag) => tag.trim().slice(0, 24))
        : [];
      const mergedTags = [...new Set([
        ...DEFAULT_TAGS,
        ...importedTags,
        ...importedTasks.map((task) => task.tag),
      ])];
      const importedSettings = backup.settings && typeof backup.settings === "object"
        ? backup.settings
        : {};
      const nextSettings = {
        weekStarts: (importedSettings.weekStarts === "Sunday" ? "Sunday" : "Monday") as WeekStartsOn,
        dark: typeof importedSettings.dark === "boolean" ? importedSettings.dark : DEFAULT_SETTINGS.dark,
      };

      if (!window.confirm("Importing this backup will replace your current habits, tasks, tags, and settings. Continue?")) {
        return;
      }

      setHabits(importedHabits);
      setTasks(importedTasks);
      setTaskTags(mergedTags);
      setSettings(nextSettings);
      showToast("Backup imported");
    } catch {
      showToast("Could not import this backup file");
    }
  }

  function resetPlanner() {
    setHabits(SAMPLE_HABITS.map((habit) => new Habit(habit)));
    setTasks(SAMPLE_TASKS.map((task) => new Task(task)));
    setTaskTags(DEFAULT_TAGS);
    setSettings(DEFAULT_SETTINGS);
    setModal("");
    showToast("Planner reset");
  }

  function toggleHabitCompletion(habitToUpdate, day) {
    setHabits((items) =>
      items.map((habit) =>
        habit.id === habitToUpdate.id ? habit.toggleCompletion(day) : habit,
      ),
    );
  }

  function toggleTaskCompletion(taskToUpdate) {
    setTasks((items) =>
      items.map((task) =>
        task.id === taskToUpdate.id ? task.toggleComplete() : task,
      ),
    );
  }

  function changeWeek(offset) {
    if (offset === 0) {
      setViewedDate(new Date());
      return;
    }
    setViewedDate((currentDate) => {
      const nextDate = new Date(currentDate);
      nextDate.setDate(nextDate.getDate() + offset * 7);
      return nextDate;
    });
  }

  const isEditorOpen = ["habit", "task", "edit-habit", "edit-task"].includes(
    modal,
  );
  const pageTitle =
    activePage === "Overview" ? "Your day, at a glance" : activePage;

  if (!token || !ready || !user) return <div className="auth-screen"><form className="auth-card" onSubmit={submitAuth}><span className="auth-mark">R</span><h1>{authMode === "login" ? "Welcome back" : "Create your account"}</h1><p>Sign in to keep your Rhythm planner in sync.</p><label>Email<input type="email" autoComplete="email" required value={authEmail} onChange={e=>setAuthEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete={authMode === "login" ? "current-password" : "new-password"} minLength={8} required value={authPassword} onChange={e=>setAuthPassword(e.target.value)}/></label>{authError&&<div className="auth-error">{authError}</div>}<button className="primary-button" type="submit">{authMode === "login" ? "Sign in" : "Create account"}</button><button className="auth-switch" type="button" onClick={()=>setAuthMode(authMode === "login" ? "register" : "login")}>{authMode === "login" ? "New to Rhythm? Create an account" : "Already have an account? Sign in"}</button></form></div>;

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          className="mobile-drawer-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        isOpen={mobileMenuOpen}
      />
      <main className="main-area">
        <TopBar
          activePage={activePage}
          isMenuOpen={mobileMenuOpen}
          onOpenMenu={() => setMobileMenuOpen(true)}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          isSearchOpen={searchOpen}
          isSearchClosing={searchClosing}
          onToggleSearch={toggleSearch}
          onCloseSearch={closeSearch}
        />
        <div className="content">
          <WelcomeHeader dateLabel={dateLabel} title={pageTitle} />
          {activePage === "Settings" ? (
            <SettingsPanel
              settings={settings}
              onSettingsChange={setSettings}
              onExport={exportData}
              onImport={importData}
              onReset={() => setModal("reset")}
              onSignOut={signOut}
              accountEmail={user.email}
            />
          ) : (
            <>
              <ProgressCards
                progress={progress}
                completedHabits={completedHabits}
                totalHabits={habits.length}
                completedTasks={completedTasks}
                totalTasks={tasks.length}
                bestStreak={bestStreak}
              />
              <section className="dashboard-grid">
                <HabitsPanel
                  habits={habits}
                  weekDates={weekDates}
                  weekdayLabels={weekdayLabels}
                  todayIndex={todayIndex}
                  onChangeWeek={changeWeek}
                  onToggleHabit={toggleHabitCompletion}
                  onEditHabit={openHabitEditor}
                  onDeleteHabit={(habit) => {
                    setHabits((items) =>
                      items.filter((item) => item.id !== habit.id),
                    );
                    showToast("Habit deleted");
                  }}
                  onAddHabit={() => openHabitEditor()}
                />
                <TasksPanel
                  tasks={tasks}
                  visibleTasks={visibleTasks}
                  filter={taskFilter}
                  onFilterChange={setTaskFilter}
                  onToggleTask={toggleTaskCompletion}
                  onEditTask={openTaskEditor}
                  onDeleteTask={(task) => {
                    setTasks((items) =>
                      items.filter((item) => item.id !== task.id),
                    );
                    showToast("Task deleted");
                  }}
                  onClearCompleted={() => {
                    setTasks((items) => items.filter((item) => !item.done));
                    showToast("Completed tasks cleared");
                  }}
                  onAddTask={() => openTaskEditor()}
                />
              </section>
            </>
          )}
        </div>
      </main>
      {isEditorOpen && (
        <ItemEditor
          modal={modal}
          draft={draftTitle}
          draftNote={draftDescription}
          habitIcon={draftHabitIcon}
          draftTime={draftTime}
          draftTag={draftTag}
          taskTags={taskTags}
          creatingTag={creatingTag}
          newTag={newTag}
          onDraftChange={setDraftTitle}
          onNoteChange={setDraftDescription}
          onHabitIconChange={setDraftHabitIcon}
          onTimeChange={setDraftTime}
          onTagChange={(value) => {
            setCreatingTag(value === "__new_tag__");
            if (value !== "__new_tag__") setDraftTag(value);
          }}
          onNewTagChange={setNewTag}
          onSave={saveItem}
          onClose={closeEditor}
        />
      )}
      {modal === "reset" && (
        <ResetConfirmation
          onConfirm={resetPlanner}
          onCancel={() => setModal("")}
        />
      )}
      <Toast message={toastMessage} />
    </div>
  );
}

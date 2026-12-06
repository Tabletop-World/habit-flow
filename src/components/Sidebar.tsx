import { Activity, LayoutDashboard, Settings2, Sparkles } from "lucide-react";

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
}

export function Sidebar({ activePage, onNavigate, isOpen }: SidebarProps) {
  const links: [string, typeof LayoutDashboard][] = [
    ["Overview", LayoutDashboard],
    ["Settings", Settings2],
  ];

  return (
    <aside className={`sidebar ${isOpen ? "mobile-open" : ""}`}>
      <a
        className="brand"
        href="#"
        onClick={(event) => {
          event.preventDefault();
          onNavigate("Overview");
        }}
      >
        <span className="brand-mark">
          <Activity size={20} />
        </span>
        <span>
          rhythm<span className="brand-dot">.</span>
        </span>
      </a>
      <div className="workspace">
        <div className="workspace-icon">☁️</div>
        <div>
          <b>My planner</b>
          <small>Your personal space</small>
        </div>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        {links.map(([label, Icon]) => (
          <button
            key={label}
            className={`nav-item ${activePage === label ? "selected" : ""}`}
            onClick={() => onNavigate(label)}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="quote-card">
          <Sparkles size={16} />
          <p>
            Small steps
            <br />
            take you far.
          </p>
          <span>Keep your own rhythm ✨</span>
        </div>
      </div>
    </aside>
  );
}

/** Header controls for the responsive navigation drawer and task search. */

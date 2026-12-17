import { Activity, LayoutDashboard, Settings2 } from "lucide-react";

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
    <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
      <a
        className="sidebar__brand"
        href="#"
        onClick={(event) => {
          event.preventDefault();
          onNavigate("Overview");
        }}
      >
        <span className="sidebar__brand-mark">
          <Activity size={20} />
        </span>
        <span>
          rhythm<span className="sidebar__brand-dot">.</span>
        </span>
      </a>
      <section className="sidebar__section" aria-label="Workspace">
        <div className="sidebar__section-label">WORKSPACE</div>
        <nav className="sidebar__nav">
          {links.map(([label, Icon]) => (
            <button
              key={label}
              className={`sidebar__nav-item ${activePage === label ? "sidebar__nav-item--active" : ""}`}
              onClick={() => onNavigate(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </section>
    </aside>
  );
}

/** Header controls for the responsive navigation drawer and task search. */

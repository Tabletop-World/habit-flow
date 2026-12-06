import { Menu, Search, ChevronRight } from "lucide-react";

interface TopBarProps {
  activePage: string;
  isMenuOpen: boolean;
  onOpenMenu: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  isSearchOpen: boolean;
  isSearchClosing: boolean;
  onToggleSearch: () => void;
  onCloseSearch: () => void;
}

export function TopBar({
  activePage,
  isMenuOpen,
  onOpenMenu,
  query,
  onQueryChange,
  isSearchOpen,
  isSearchClosing,
  onToggleSearch,
  onCloseSearch,
}: TopBarProps) {
  return (
    <header className={`topbar ${isSearchOpen ? "search-active" : ""}`}>
      <button
        className="mobile-menu-toggle"
        aria-label="Open navigation menu"
        aria-expanded={isMenuOpen}
        onClick={onOpenMenu}
      >
        <Menu size={20} />
      </button>
      <div className="crumb">
        My planner <ChevronRight size={14} /> <b>{activePage}</b>
      </div>
      <div className="top-actions">
        {isSearchOpen && (
          <input
            className={`search-input ${isSearchClosing ? "closing" : ""}`}
            autoFocus
            placeholder="Search tasks..."
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && onCloseSearch()}
          />
        )}
        <button
          className="icon-button"
          aria-label="Search"
          onClick={onToggleSearch}
        >
          <Search size={18} />
        </button>
      </div>
    </header>
  );
}

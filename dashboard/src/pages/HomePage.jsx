import { Link, useNavigate } from "react-router-dom";
import {
  FolderGit,
  History,
  Home,
  LayoutGrid,
  LogOut,
  MessageSquareMore,
  Package2,
  PanelLeft,
  PencilRuler,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffect, useState } from "react";
import ContentStudio from "./ContentStudio";
import Dashboard from "./sub-components/Dashboard";
import AddSkill from "./sub-components/AddSkill";
import AddProject from "./sub-components/AddProject";
import AddSoftwareApplications from "./sub-components/AddSoftwareApplications";
import Account from "./sub-components/Account";
import { useDispatch, useSelector } from "react-redux";
import { clearAllUserErrors, logout } from "@/store/slices/userSlice";
import { toast } from "react-toastify";
import Messages from "./sub-components/Messages";
import AddTimeline from "./sub-components/AddTimeline";
import ManageTimeline from "./ManageTimeline";

const HomePage = () => {
  const [active, setActive] = useState("Dashboard");
  const [contentDirty, setContentDirty] = useState(false);
  const switchActive = (next) => {
    if (
      contentDirty &&
      !window.confirm("Leave without saving your content changes?")
    )
      return;
    setActive(next);
  };
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, error, user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const handleLogout = () => {
    if (
      contentDirty &&
      !window.confirm("Sign out without saving your content changes?")
    )
      return;
    dispatch(logout());
    toast.success("Logged Out!");
  };
  const navigateTo = useNavigate();
  useEffect(() => {
    if (
      error &&
      !error.toLowerCase().includes("authenticated") &&
      !error.toLowerCase().includes("session")
    ) {
      toast.error(error);
      dispatch(clearAllUserErrors());
    }
    if (!isAuthenticated) {
      navigateTo("/login");
    }
  }, [isAuthenticated, error, dispatch, navigateTo]);
  const items = [
    ["Dashboard", Home, "Overview"],
    ["Add Project", FolderGit, "Add project"],
    ["Add Skill", PencilRuler, "Add skill"],
    ["Add Uses", LayoutGrid, "Add tool"],
    ["Timeline", History, "Timeline"],
    ["Messages", MessageSquareMore, "Messages"],
    ["Account", User, "Account"],
    ["Publishing", FolderGit, "Content & publishing"],
  ];
  const navigation = (close = () => {}) => (
    <nav aria-label="Main navigation" className="space-y-1">
      {items.map(([key, Icon, label]) => (
        <button
          key={key}
          type="button"
          aria-current={active === key ? "page" : undefined}
          onClick={() => {
            switchActive(key);
            close();
          }}
          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all duration-200 active:scale-[0.985] ${
            active === key
              ? "bg-primary text-primary-foreground shadow-[0_6px_16px_-6px_rgba(184,74,28,0.5)]"
              : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
          }`}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {label}
        </button>
      ))}
    </nav>
  );
  return (
    <div className="admin-shell min-h-screen bg-background text-foreground">
      <a className="sr-only focus:not-sr-only" href="#workspace">
        Skip to workspace
      </a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border/80 bg-card/95 backdrop-blur-xl px-4 py-6 sm:flex">
        <Link
          to="/"
          onClick={() => switchActive("Dashboard")}
          className="mb-8 flex items-center gap-3 px-2.5 group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground text-base font-bold text-background shadow-xs transition-transform duration-200 group-hover:scale-105">
            R.
          </span>
          <span className="text-sm font-semibold tracking-tight">
            Portfolio studio
            <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
              {user?.fullName || "Rajiv Jha"}
            </span>
          </span>
        </Link>
        <p className="mb-2.5 px-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
          Workspace
        </p>
        {navigation()}
        <div className="mt-auto border-t border-border/70 pt-4 space-y-1">
          <a
            href="https://portfolio-beta-ochre-90.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium text-foreground/90 hover:bg-accent/70 hover:text-primary transition-colors"
          >
            <span>Open portfolio</span>
            <span className="text-xs opacity-70">↗</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border/75 bg-background/80 backdrop-blur-xl px-5 py-4 sm:ml-64 sm:px-8">
        <div className="flex items-center gap-3">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                className="sm:hidden rounded-xl"
                aria-label="Open navigation"
              >
                <PanelLeft className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pt-12">
              <h2 className="mb-6 text-lg font-semibold">Portfolio studio</h2>
              {navigation(() => setMenuOpen(false))}
              <Button variant="ghost" onClick={handleLogout} className="mt-6">
                Sign out
              </Button>
            </SheetContent>
          </Sheet>
          <div>
            <p className="text-[11px] font-medium text-muted-foreground">
              Your portfolio, up to date.
            </p>
            <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
              {items.find(([key]) => key === active)?.[2] || "Overview"}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-full border border-border/80 bg-card/90 py-1 pl-3.5 pr-1.5 shadow-2xs">
          <span className="hidden text-xs font-medium text-foreground/90 md:block">
            {user?.fullName || "Rajiv Jha"}
          </span>
          <img
            src={user?.avatar?.url || "/me.jpg"}
            alt="Profile"
            className="h-8 w-8 rounded-full border border-border object-cover"
          />
        </div>
      </header>
      <div id="workspace" className="admin-workspace sm:ml-64">
        {active !== "Publishing" && (
          <div className="mx-auto max-w-[1440px] px-5 pt-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/75 bg-card/75 px-4 py-2.5 text-xs text-muted-foreground backdrop-blur-sm">
              <span>Content edits are saved as drafts before going live.</span>
              <button
                type="button"
                className="font-medium text-primary hover:underline underline-offset-4 transition-colors"
                onClick={() => switchActive("Publishing")}
              >
                Preview &amp; publish changes →
              </button>
            </div>
          </div>
        )}
        {(() => {
          switch (active) {
            case "Publishing":
              return <ContentStudio onDirtyChange={setContentDirty} />;
            case "Dashboard":
              return <Dashboard onNavigate={switchActive} />;
            case "Add Project":
              return <AddProject />;
            case "Add Skill":
              return <AddSkill />;
            case "Add Uses":
              return <AddSoftwareApplications />;
            case "Add Timeline":
            case "Timeline":
            case "Manage Timeline":
              return <ManageTimeline onBack={() => setActive("Dashboard")} />;
            case "Messages":
              return <Messages />;
            case "Account":
              return <Account />;
            default:
              return <Dashboard onNavigate={switchActive} />;
          }
        })()}
      </div>
    </div>
  );
};

export default HomePage;

import { Outlet, Link, useLocation } from "react-router-dom"
import { useState } from "react"

export default function Layout() {
  const location = useLocation()

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans selection:bg-primary/20 selection:text-primary">
      {/* Header - Minimal & Aesthetic */}
      <header className="glass sticky top-0 z-50 px-8 py-4 flex justify-between items-center transition-all">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <MailIcon />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight heading-aesthetic text-slate-900">
              Matrix<span className="text-primary">Mail</span>
            </h1>
            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider leading-none">
              Aesthetic Workspace
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 border-l pl-6 border-slate-200">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900 leading-none mb-1">
                Utsav L.
              </p>
              <p className="text-[10px] text-muted-foreground font-medium leading-none">
                Pro Plan Active
              </p>
            </div>
            <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center border border-primary/20 overflow-hidden shadow-inner">
              <img
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Utsav"
                alt="avatar"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 max-w-[1600px] mx-auto w-full p-6 gap-6 overflow-hidden">
        {/* Sidebar - Clean & Modern */}
        <aside className="w-64 hidden md:flex flex-col gap-2">
          <div className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-[0.2em] mb-4 px-4">
            Workspace
          </div>

          <SidebarLink
            to="/"
            icon={<InboxIcon />}
            label="Inbox"
            active={location.pathname === "/"}
          />
          <SidebarLink
            to="/sent"
            icon={<SendIcon />}
            label="Sent"
            active={location.pathname === "/sent"}
          />
          <SidebarLink
            to="/drafts"
            icon={<FileIcon />}
            label="Drafts"
            active={location.pathname === "/drafts"}
          />
          <SidebarLink
            to="/trash"
            icon={<TrashIcon />}
            label="Trash"
            active={location.pathname === "/trash"}
          />

          <div className="mt-8 px-4">
            <div className="text-[10px] font-bold text-muted-foreground/50 uppercase tracking-[0.2em] mb-4">
              Cloud Storage
            </div>
            <div className="space-y-3">
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-full rounded-full"
                  style={{ width: "68%" }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] font-semibold text-muted-foreground">
                <span>13.6 GB of 20 GB</span>
                <span>68%</span>
              </div>
            </div>
          </div>

          <div className="mt-auto bg-primary/5 p-4 rounded-2xl border border-primary/10">
            <p className="text-xs font-bold text-primary mb-2">
              Upgrade to Pro
            </p>
            <p className="text-[10px] text-muted-foreground mb-4">
              Get unlimited custom templates and AI assistance.
            </p>
            <button className="w-full py-2 bg-primary text-white text-[10px] font-bold rounded-xl shadow-md shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]">
              View Plans
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 bg-white/40 rounded-[2rem] border border-white/60 p-8 shadow-premium relative overflow-y-auto backdrop-blur-sm">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function SidebarLink({
  to,
  icon,
  label,
  active,
}: {
  to: string
  icon: React.ReactNode
  label: string
  active: boolean
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all group ${
        active
          ? "bg-primary text-white shadow-lg shadow-primary/20"
          : "text-slate-500 hover:bg-white hover:text-primary hover:shadow-sm"
      }`}
    >
      <span
        className={
          active ? "text-white" : "text-slate-400 group-hover:text-primary"
        }
      >
        {icon}
      </span>
      <span className="text-sm">{label}</span>
      {active && (
        <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full"></div>
      )}
    </Link>
  )
}

function MailIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      <rect width="20" height="16" x="2" y="4" rx="3" />
    </svg>
  )
}

function InboxIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}

function FileIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14.5 2 14.5 8 20 8" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  )
}

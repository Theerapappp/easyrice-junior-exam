import { Link, Outlet } from "react-router-dom"
import { ClipboardList, PlusCircle } from "lucide-react"

export function Layout() {
  return (
    <div className="min-h-screen bg-muted/20">
      <header className="sticky top-0 z-30 border-b bg-background shadow-sm">
        <div className="container flex h-16 max-w-7xl items-center px-4 md:px-6">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <ClipboardList className="h-6 w-6 text-primary" />
            <span>EASYRICE</span>
          </div>
          <nav className="ml-8 hidden gap-6 md:flex">
            <Link to="/history" className="text-sm font-medium transition-colors hover:text-primary">
              History
            </Link>
            <Link to="/create" className="text-sm font-medium transition-colors hover:text-primary flex items-center gap-1">
              <PlusCircle className="h-4 w-4" />
              New Inspection
            </Link>
          </nav>
        </div>
      </header>
      <main className="container max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}

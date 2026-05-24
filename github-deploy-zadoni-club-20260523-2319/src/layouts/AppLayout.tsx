import {
  BarChart3,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  PanelLeft,
  ShoppingCart,
  UserRoundCog,
  Users,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useIsAdmin } from "../lib/useIsAdmin";

const navItems = [
  { to: "/dashboard", label: "Dashboard Admin", icon: LayoutDashboard },
  { to: "/vendedores", label: "Vendedores", icon: Users },
  { to: "/produtos", label: "Produtos", icon: Package },
  { to: "/vendas", label: "Vendas", icon: ShoppingCart },
  { to: "/estoque", label: "Estoque", icon: Boxes },
  { to: "/indicacoes", label: "Indicações", icon: ClipboardList },
  { to: "/painel-vendedor", label: "Painel do Vendedor", icon: UserRoundCog },
];

export function AppLayout() {
  const { isAdmin, toggle } = useIsAdmin();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-slate-200 bg-white px-4 py-5 lg:block">
        <div className="flex h-full flex-col">
          <div className="px-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              Zadoni
            </p>
            <h2 className="mt-1 text-xl font-semibold text-slate-950">
              Club Admin
            </h2>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-950",
                  ].join(" ")
                }
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <PanelLeft className="h-5 w-5 text-slate-500 lg:hidden" />
              <span className="text-sm font-semibold text-slate-950">
                Zadoni Club
              </span>
              <div className="ml-4 flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={isAdmin}
                    onChange={toggle}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Admin
                </label>
              </div>
            </div>
            <NavLink
              to="/login"
              className="rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Login
            </NavLink>
          </div>
          <nav className="flex gap-1 overflow-x-auto border-t border-slate-200 px-4 py-2 lg:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
                    isActive
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-600",
                  ].join(" ")
                }
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

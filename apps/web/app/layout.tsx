import "./globals.css";
import Link from "next/link";
import { AuthProvider } from "../lib/auth-context";

const navItems = [
  ["/", "Dashboard"],
  ["/objects", "Objekte"],
  ["/persons", "Personen"],
  ["/tasks", "Aufgaben"],
  ["/reviews", "Pruefqueue"],
  ["/data-room", "Datenraum"],
  ["/users", "Benutzer"],
];

export default function RootLayout(props: Readonly<{ children: React.ReactNode }>) {
  const { children } = props;
  return (
    <html lang="de">
      <body>
        <AuthProvider>
          <div className="shell">
            <aside className="sidebar">
              <h1>Hausmeisterservice</h1>
              <nav>
                {navItems.map(([href, label]) => (
                  <Link key={href} href={href}>
                    {label}
                  </Link>
                ))}
              </nav>
            </aside>
            <main className="content">{children}</main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

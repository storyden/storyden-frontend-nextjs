import type { Metadata } from "next";
import "./globals.css";
import { accountGet } from "@/api/openapi-server/accounts";

export const metadata: Metadata = {
  title: "Storyden",
  description: "Simple discussion community.",
};

async function getUser() {
  try {
    const response = await accountGet();
    return response;
  } catch (err) {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getUser();

  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <div className="header-content">
              <div className="logo">
                <a href="/">Storyden</a>
              </div>
              <nav className="nav">
                <a href="/">home</a>
                <a href="/categories">categories</a>
                {user && <a href="/submit">submit</a>}
                {user ? (
                  <>
                    <span>welcome, {user.data.handle}</span>
                    <a href="/logout">logout</a>
                  </>
                ) : (
                  <>
                    <a href="/login">login</a>
                    <a href="/register">register</a>
                  </>
                )}
              </nav>
            </div>
          </header>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}

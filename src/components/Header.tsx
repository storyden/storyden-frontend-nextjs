"use client";

import { useAuth } from "@/lib/auth";

export default function Header() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <a href="/">Storyden</a>
        </div>
        <nav className="nav">
          <a href="/">home</a>
          <a href="/categories">categories</a>
          {user && <a href="/submit">submit</a>}
          {loading ? (
            <span>...</span>
          ) : user ? (
            <>
              <span>welcome, {user.handle}</span>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  logout();
                }}
              >
                logout
              </a>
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
  );
}

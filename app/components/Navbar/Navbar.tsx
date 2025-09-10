"use client";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

const menuItems = [
  { name: "Home", href: "/" },
  { name: "Transaction", href: "/dashboard" },
  { name: "Login", href: "/login" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    setToken(localStorage.getItem("token"));

    const handleStorage = () => setToken(localStorage.getItem("token"));
    const handleAuth = () => setToken(localStorage.getItem("token"));

    window.addEventListener("storage", handleStorage);
    window.addEventListener("auth", handleAuth);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("auth", handleAuth);
    };
  }, []);

  if (!mounted) return null;

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setOpen(false);
    router.replace("/");
    window.dispatchEvent(new Event("storage"));
  };

  const menu = token
    ? menuItems.filter((item) => item.name !== "Login")
    : menuItems;

  return (
    <nav className="bg-gray-100 border-b shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div
            className="flex-shrink-0 text-xl font-bold text-blue-600 cursor-pointer"
            onClick={() => router.push("/")}
          >
            ADB Bank
          </div>

          <div className="hidden md:flex items-center space-x-8 ml-8">
            {menu.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded transition"
              >
                {item.name}
              </a>
            ))}
          </div>

          <div className="hidden md:flex flex-1 justify-end space-x-4 px-4 items-center">
            <input
              type="text"
              placeholder="Search..."
              className="w-64 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            />
            {token && (
              <p
                className="cursor-pointer text-black hover:text-blue-600"
                onClick={handleLogout}
              >
                Logout
              </p>
            )}
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setOpen(!open)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 focus:outline-none"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {open ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden px-2 pb-3 space-y-1 bg-white shadow">
          {menu.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="block text-gray-700 hover:text-blue-600 px-3 py-2 rounded transition"
              onClick={() => setOpen(false)}
            >
              {item.name}
            </a>
          ))}
          <div className="px-3 pt-2 space-y-2">
            <input
              type="text"
              placeholder="Search..."
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            />
            {token && (
              <p
                className="cursor-pointer text-black hover:text-blue-600"
                onClick={handleLogout}
              >
                Logout
              </p>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

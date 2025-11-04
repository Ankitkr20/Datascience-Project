"use client";

import React, { useState } from "react";
import Link from "next/link";
import Head from "next/head";
import { usePathname } from "next/navigation";
import { FiMenu, FiX, FiChevronDown } from "react-icons/fi";
import Search from "./Search";

// Type definitions
type NavItem = {
  name: string;
  path: string;
  type?: "link" | "navlink" | "dropdown" | "anchor";
  dropdown?: { name: string; path: string }[];
};

export default function Navbar(): JSX.Element {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState<{ [key: string]: boolean }>(
    {}
  );

  // Nav items
  const navItems: NavItem[] = [
    { name: "Home", path: "/", type: "link" },
    { name: "Recommend Movies", path: "/recommend", type: "link" },
  ];

  // Render nav link
  const renderNavItem = (item: NavItem) => {
    const isActive = pathname === item.path;
    const baseClasses = "transition-colors hover:text-indigo-500";
    const activeClass = isActive
      ? "text-indigo-500 font-semibold"
      : "text-gray-800";

    if (item.type === "link" || item.type === "navlink") {
      return (
        <Link href={item.path} className={`${baseClasses} ${activeClass}`}>
          {item.name}
        </Link>
      );
    } else {
      return (
        <a
          href={item.path}
          className={`${baseClasses} text-gray-800`}
          aria-label={item.name}
        >
          {item.name}
        </a>
      );
    }
  };

  return (
    <>
      {/* Navbar */}
      <header className="shadow sticky top-0 z-50 bg-white">
        <nav className="px-4 py-2" aria-label="Primary Navigation">
          <div className="flex items-center justify-between py-4 px-2 md:px-4 mx-auto max-w-7xl">
            {/* Logo */}
            <Link
              href="/"
              className="text-xl font-bold text-gray-800"
              aria-label="Go to homepage"
            >
              <span className="text-indigo-500">Movie Zone</span>
            </Link>

            {/* Mobile menu toggle */}
            <button
              className="md:hidden text-2xl"
              onClick={() => setIsOpen((s) => !s)}
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              type="button"
            >
              {isOpen ? <FiX /> : <FiMenu />}
            </button>

            {/* Desktop menu */}
            <ul className="hidden md:flex gap-x-6 items-center" role="menubar">
              {navItems.map((item) => (
                <li key={item.name} className="relative group" role="none">
                  <span className="inline-block transition-all px-4 py-2 rounded-full hover:bg-white hover:shadow-lg hover:scale-105">
                    {renderNavItem(item)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Search & CTA */}
            <div className="hidden md:flex items-center gap-x-3">
              <Search buttonClassName="bg-gray-100 rounded-full p-2 transition hover:bg-gray-200 focus:outline-none" />
              <Link href="/most-viewed">
              <button className="bg-indigo-500 hover:bg-indigo-600 transition duration-200 shadow rounded py-2 px-3 text-white text-sm">
                Most Viewed Movies
              </button>
              </Link>
            </div>
          </div>

          {/* Mobile Menu */}
          {isOpen && (
            <div className="md:hidden mt-4 space-y-3" aria-expanded={isOpen}>
              {navItems.map((item) => (
                <div key={item.name} onClick={() => setIsOpen(false)}>
                  {renderNavItem(item)}
                </div>
              ))}
              {/* Mobile search in menu */}
              <Search />
            </div>
          )}
        </nav>
      </header>
    </>
  );
}

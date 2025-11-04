"use client";

import  React,{ useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";

// Type definitions
type SearchItem = {
  title: string;
  url: string;
  content: string;
};

const SEARCH_DATA: SearchItem[] = [
  { title: "Home", url: "/", content: "Welcome to Zone" },
  { title: "Escorts", url: "/escorts", content: "Find trusted escorts nearby." },
  { title: "Dating", url: "/dating", content: "Connect and chat for your dating journey." },
  { title: "Adult Clubs", url: "/adult-clubs", content: "Exclusive adult clubs in your city." },
  { title: "Blog", url: "/blog", content: "Tips, stories, and guides for our users." },
  { title: "Playboy", url: "/#escorts", content: "Premium services and lifestyle content." },
];

// Utility function to highlight search matches
function highlight(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  if (i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <span className="bg-yellow-200 font-semibold">{text.slice(i, i + query.length)}</span>
      {text.slice(i + query.length)}
    </>
  );
}

type Props = {
  buttonClassName?: string;
  mobileButtonClassName?: string;
};

export default function Search({ buttonClassName = "", mobileButtonClassName = "" }: Props): JSX.Element {
  const router = useRouter();
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState<SearchItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  const resultsListRef = useRef<HTMLUListElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLLIElement | null>>([]);

  // Live search filtering
  useEffect(() => {
    if (query.trim()) {
      const q = query.toLowerCase();
      const results = SEARCH_DATA.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q)
      );
      setFiltered(results);
      setActiveIndex(results.length ? 0 : -1);
    } else {
      setFiltered([]);
      setActiveIndex(-1);
    }
  }, [query]);

  // Keyboard navigation for search overlay
  useEffect(() => {
    if (!showSearch) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowSearch(false);
        return;
      }
      if (filtered.length) {
        if (e.key === "ArrowDown") {
          setActiveIndex((i) => (i + 1) % filtered.length);
          e.preventDefault();
        }
        if (e.key === "ArrowUp") {
          setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
          e.preventDefault();
        }
        if (e.key === "Enter" && activeIndex !== -1) {
          router.push(filtered[activeIndex].url);
          setShowSearch(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filtered, activeIndex, showSearch, router]);

  // Scroll to active search result
  useEffect(() => {
    if (activeIndex !== -1 && itemRefs.current[activeIndex]) {
      itemRefs.current[activeIndex]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [activeIndex]);

  // Focus search input when overlay opens
  useEffect(() => {
    if (showSearch && inputRef.current) inputRef.current.focus();
  }, [showSearch]);

  // Handle overlay click outside search box
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) setShowSearch(false);
  };

  return (
    <>
      {/* Desktop search button */}
      <button
        onClick={() => setShowSearch(true)}
        className={`bg-gray-100 rounded-full p-2 transition hover:bg-gray-200 ${buttonClassName}`}
        aria-label="Open search"
        type="button"
      >
        <FiSearch className="text-xl text-gray-700" />
      </button>

      {/* Mobile search button */}
      <button
        onClick={() => setShowSearch(true)}
        className={`md:hidden text-2xl ${mobileButtonClassName}`}
        aria-label="Open search"
        type="button"
      >
        <FiSearch />
      </button>

      {/* Floating search overlay */}
      {showSearch && (
        <div
          onClick={handleOverlayClick}
          className="fixed inset-0 z-99 flex flex-col items-center justify-start pt-14 bg-black/10 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full flex justify-center">
            <div className="mt-6 bg-white rounded-2xl border px-4 py-3 shadow max-w-3xl w-[95%] md:w-[80%] transition">
              <div className="flex items-center gap-1 mb-3">
                <FiSearch className="text-2xl text-gray-700 mr-2" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search services..."
                  className="flex-1 bg-transparent border-none outline-none text-base md:text-lg text-gray-900 placeholder-gray-400"
                  aria-label="Search"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="ml-2 text-lg bg-gray-200 rounded-full p-1"
                    aria-label="Clear search"
                  >
                    <FiX />
                  </button>
                )}
              </div>

              <ul
                ref={resultsListRef}
                className="max-h-64 overflow-y-auto"
                tabIndex={-1}
              >
                {query ? (
                  filtered.length ? (
                    filtered.map((item, idx) => (
                      <li
                        key={item.url}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        className={`py-2 px-2 border-b last:border-b-0 rounded cursor-pointer transition ${
                          idx === activeIndex ? "bg-indigo-50 text-indigo-700" : ""
                        }`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          router.push(item.url);
                          setShowSearch(false);
                        }}
                        role="option"
                        aria-selected={idx === activeIndex}
                      >
                        <span className="block font-bold text-indigo-600 hover:underline">
                          {highlight(item.title, query)}
                        </span>
                        <span className="text-gray-700 text-sm block">
                          {highlight(item.content, query)}
                        </span>
                      </li>
                    ))
                  ) : (
                    <li className="py-4 text-gray-500 text-center">
                      No results found
                    </li>
                  )
                ) : (
                  <li className="py-4 text-gray-400 text-center">
                    Type something to search
                  </li>
                )}
              </ul>
            </div>
          </div>

          <button
            onClick={() => setShowSearch(false)}
            className="absolute top-4 right-5 bg-white/70 rounded-full p-2 text-2xl hover:bg-white transition z-101 shadow"
            aria-label="Close search"
            type="button"
          >
            <FiX />
          </button>
        </div>
      )}
    </>
  );
}

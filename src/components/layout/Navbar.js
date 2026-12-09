"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, BookOpen, Menu, X, Search, User } from "lucide-react";
import { supabase } from "@/lib/supabase";

const links = [
  { label: "Home", href: "/", icon: House },
  { label: "Courses", href: "/courses", icon: BookOpen },
];

function Avatar() {
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/60 bg-accent/15 text-accent">
      <User size={20} />
    </span>
  );
}

function NavbarContent() {
  const [panel, setPanel] = useState(null); // "menu", "search" or null
  const [query, setQuery] = useState("");
  const [courses, setCourses] = useState(null);
  const pathname = usePathname();
  const current = pathname.startsWith("/courses") ? "Courses" : "Home";
  const inCourse = pathname.startsWith("/courses/");

  const loadCourses = () => {
    supabase
      .from("courses")
      .select("slug, title, description, chapters(lessons(title))")
      .order("position")
      .then(({ data }) => {
        setCourses(
          (data ?? []).map((course) => ({
            slug: course.slug,
            title: course.title,
            description: course.description,
            lessonTitles: course.chapters.flatMap((chapter) =>
              chapter.lessons.map((lesson) => lesson.title)
            ),
          }))
        );
      });
  };

  const text = query.trim().toLowerCase();
  const results = (courses ?? []).filter((course) =>
    [course.title, course.description, ...course.lessonTitles]
      .join(" ")
      .toLowerCase()
      .includes(text)
  );

  const toggle = (name) => {
    setPanel(panel === name ? null : name);
    setQuery("");
    if (name === "search" && courses === null) loadCourses();
  };

  return (
    <>
      <header
        className={`relative z-20 w-full px-3 pt-4 md:pt-5 ${
          inCourse ? "md:px-6" : "md:pl-28 md:pr-12"
        }`}
        onKeyDown={(e) => e.key === "Escape" && setPanel(null)}
      >
        <nav className="hero-glass rounded-2xl px-4 py-3 md:px-5">
          <div className="hero-glass-content">
            <div className="flex min-h-11 items-center gap-3">
              <Link href="/" className="mr-auto text-lg font-bold">
                Dev<span className="text-accent">Path</span>
              </Link>

              {inCourse &&
                links.map(({ label, href }) => (
                  <Link
                    key={label}
                    href={href}
                    className="hidden px-2 text-sm hover:text-accent md:block"
                  >
                    {label}
                  </Link>
                ))}

              {/* Search: icon on phones, box on desktop */}
              <button
                type="button"
                onClick={() => toggle("search")}
                aria-label="Search courses"
                aria-expanded={panel === "search"}
                className="flex h-11 w-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-black/30 text-foreground hover:border-accent/60 md:w-64 md:justify-start md:px-4"
              >
                <Search size={19} />
                <span className="hidden text-sm text-muted md:inline">Search courses</span>
              </button>

              {/* Profile placeholder (desktop) */}
              <div className="hidden md:block" title="Profile">
                <Avatar />
              </div>

              {/* Menu button (phones) */}
              <button
                type="button"
                onClick={() => toggle("menu")}
                aria-label={panel === "menu" ? "Close menu" : "Open menu"}
                aria-expanded={panel === "menu"}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent bg-[#2E9E4F] text-foreground md:hidden"
              >
                {panel === "menu" ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>

            {panel === "search" && (
              <div className="mt-3 border-t border-white/15 pt-3">
                <input
                  autoFocus
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a course name"
                  aria-label="Search courses"
                  className="w-full rounded-xl border border-white/20 bg-black/50 px-4 py-3 text-foreground outline-none focus:border-accent"
                />

                <div className="mt-2 flex flex-col gap-1">
                  {courses === null && <p className="px-3 py-3 text-muted">Loading...</p>}

                  {results.map((course) =>
                    course.lessonTitles.length > 0 ? (
                      <Link
                        key={course.slug}
                        href={`/courses/${course.slug}`}
                        onClick={() => setPanel(null)}
                        className="rounded-xl px-3 py-3 hover:bg-accent/15"
                      >
                        {course.title}
                      </Link>
                    ) : (
                      <p key={course.slug} className="flex justify-between px-3 py-3">
                        {course.title}
                        <span className="text-sm text-muted">Coming soon</span>
                      </p>
                    )
                  )}

                  {courses !== null && results.length === 0 && (
                    <p className="px-3 py-3 text-muted">No courses found.</p>
                  )}
                </div>
              </div>
            )}

            {panel === "menu" && (
              <div className="mt-3 flex flex-col gap-2 border-t border-white/15 pt-3 md:hidden">
                {links.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setPanel(null)}
                    aria-current={current === label ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-3 ${
                      current === label
                        ? "border-accent/50 bg-accent/15 text-accent"
                        : "border-transparent text-foreground"
                    }`}
                  >
                    <Icon size={20} />
                    {label}
                  </Link>
                ))}

                <div className="flex items-center gap-3 border-t border-white/15 px-1 pt-3">
                  <Avatar />
                  <span>Profile</span>
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* Side menu on desktop (hidden inside a course) */}
      <div
        className={`fixed left-6 top-1/2 z-30 hidden -translate-y-1/2 ${
          inCourse ? "" : "md:block"
        }`}
      >
        <nav className="hero-glass rounded-3xl p-2">
          <div className="hero-glass-content flex flex-col gap-2">
            {links.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                aria-label={label}
                title={label}
                aria-current={current === label ? "page" : undefined}
                className={`relative rounded-2xl p-3 ${
                  current === label
                    ? "bg-accent/15 text-accent"
                    : "text-muted hover:bg-white/10"
                }`}
              >
                {current === label && (
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-accent" />
                )}
                <Icon size={21} />
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={<div className="h-24" />}>
      <NavbarContent />
    </Suspense>
  );
}
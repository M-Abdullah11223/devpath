"use client";

import { useState, useSyncExternalStore } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ListTree, X } from "lucide-react";

function subscribe(callback) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

export default function CourseReader({ course }) {
  const [open, setOpen] = useState(false);
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");

  const index = course.lessons.findIndex((l) => l.id === hash);
  const lesson = course.lessons[index];
  const previous = course.lessons[index - 1];
  const next = course.lessons[index + 1];

  if (course.lessons.length === 0) return <p className="p-6">Lessons are coming soon.</p>;

  const close = () => {
    setOpen(false);
    window.scrollTo(0, 0);
  };

  /* ---------- Contents page: shown first, before any lesson is chosen ---------- */
  if (!lesson) {
    const chapters = course.chapters.filter((chapter) => chapter.lessons.length > 0);

    return (
      <div className="w-full px-3 pb-8 pt-4 md:px-6 md:py-6">
        <div className="hero-glass card-glass rounded-3xl p-6 md:p-10">
          <div className="hero-glass-content">
            <p className="text-sm text-accent">{course.path}</p>
            <h1 className="mt-1 text-3xl font-semibold md:text-5xl">{course.title}</h1>
            {course.description && <p className="mt-3 max-w-3xl text-white">{course.description}</p>}
            <p className="mt-3 text-sm text-muted">
              {chapters.length} {chapters.length === 1 ? "chapter" : "chapters"} · {course.lessons.length}{" "}
              {course.lessons.length === 1 ? "lesson" : "lessons"}
            </p>
            <a href={`#${course.lessons[0].id}`} onClick={close} className="btn mt-6 inline-block">
              Start learning
            </a>
          </div>
        </div>

        <h2 className="mt-8 text-2xl font-semibold">Contents</h2>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {chapters.map((chapter) => (
            <section key={chapter.title} className="hero-glass card-glass rounded-3xl p-5 md:p-6">
              <div className="hero-glass-content">
                <h3 className="text-xl font-semibold text-accent">{chapter.title}</h3>
                <ul className="mt-3 grid gap-1">
                  {chapter.lessons.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={close}
                        className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 hover:bg-white/10"
                      >
                        <span>{item.title}</span>
                        <span className="text-accent">→</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  /* ---------- Lesson page ---------- */
  return (
    <div className="grid w-full grid-cols-1 px-3 pb-8 pt-4 md:grid-cols-[280px_minmax(0,1fr)] md:gap-5 md:px-6 md:py-6">
      <aside className="md:sticky md:top-4 md:self-start">
        {/* Tap outside to close (phones) */}
        {open && (
          <div onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/60 md:hidden" />
        )}

        {/* Chapter list: slides up from the bottom on phones, sidebar on desktop */}
        <div className={`fixed inset-x-3 bottom-4 z-40 md:static md:block ${open ? "block" : "hidden"}`}>
          <div className="hero-glass card-glass rounded-3xl p-4">
            <div className="hero-glass-content max-h-[60vh] overflow-y-auto md:max-h-[80vh]">
              <a href="#" onClick={close} className="mb-2 block text-sm text-accent">
                ← Contents
              </a>
              <p className="text-lg font-bold">{course.title}</p>
              {course.chapters.map((chapter) => (
                <div key={chapter.title} className="mt-4">
                  <p className="mb-1 text-sm text-accent">{chapter.title}</p>
                  {chapter.lessons.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={close}
                      aria-current={item.id === lesson.id ? "page" : undefined}
                      className={`block rounded-xl px-3 py-2 ${item.id === lesson.id ? "bg-accent/20 text-accent" : "hover:bg-white/10"}`}
                    >
                      {item.title}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      <article className="relative min-w-0 rounded-3xl border border-white/15 bg-black/40 p-5 md:min-h-[calc(100vh-130px)] md:p-10">
        {/* Floating chapters button (phones): sits in the card corner and follows you down */}
        <div className="absolute right-4 top-4 z-40 md:hidden">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close chapters" : "Open chapters"}
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-accent bg-[#2E9E4F] text-white shadow-lg shadow-black/50"
          >
            {open ? <X size={21} /> : <ListTree size={21} />}
          </button>
        </div>

        <h1 className="pr-14 text-3xl font-semibold md:pr-0 md:text-4xl">{lesson.title}</h1>
        <div className="lesson">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.text}</ReactMarkdown>
        </div>

        <div className="mt-10 flex justify-between gap-3">
          {previous ? <a href={`#${previous.id}`} onClick={close} className="btn">Previous</a> : <span />}
          {next && <a href={`#${next.id}`} onClick={close} className="btn">Next</a>}
        </div>
      </article>
    </div>
  );
}

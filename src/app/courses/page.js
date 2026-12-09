import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import HeroBackground from "@/components/HeroBackground";
import { getCourses } from "@/lib/courses";

export const metadata = { title: "Courses" };

async function Roadmap() {
  const courses = await getCourses();
  const paths = [...new Set(courses.map((course) => course.path))];

  return (
    <>
      {paths.map((path) => {
        const items = courses.filter((course) => course.path === path);

        return (
          <section key={path} className="mt-10">
            <h2 className="text-2xl font-semibold text-accent">{path}</h2>

            <ol className="mt-6">
              {items.map((course, index) => {
                const ready = course.lessons.length > 0;

                return (
                  <li key={course.slug} className="relative flex gap-3 pb-6 md:gap-6">
                    {index < items.length - 1 && (
                      <span className="absolute bottom-0 left-5 top-10 w-0.5 -translate-x-1/2 bg-accent/40" />
                    )}

                    <span
                      className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent font-bold ${
                        ready ? "bg-[#2E9E4F] text-white" : "bg-background text-accent"
                      }`}
                    >
                      {index + 1}
                    </span>

                    <article className="hero-glass card-glass min-w-0 flex-1 rounded-3xl p-5 md:p-7">
                      <div className="hero-glass-content">
                        <h3 className="text-2xl font-semibold">{course.title}</h3>
                        <p className="mt-2 text-white">{course.description}</p>

                        <div className="mt-5">
                          {ready ? (
                            <Link href={`/courses/${course.slug}`} className="btn">
                              Start reading
                            </Link>
                          ) : (
                            <p className="text-sm text-accent">Coming soon</p>
                          )}
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </>
  );
}

export default function CoursesPage() {
  return (
    <main className="relative min-h-screen pb-16">
      <HeroBackground />
      <Navbar />

      <div className="relative z-10 px-3 md:pl-28 md:pr-12">
        <div className="w-full pt-10 md:pt-16">
          <h1 className="text-4xl font-semibold md:text-6xl">
            Your <span className="text-accent">roadmap</span>
          </h1>
          <p className="mt-3 text-lg text-white">Follow the courses step by step.</p>

          <Suspense fallback={<p className="mt-10 text-white">Loading courses...</p>}>
            <Roadmap />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
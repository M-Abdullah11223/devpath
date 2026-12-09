import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import HeroBackground from "@/components/HeroBackground";
import { getCourses } from "@/lib/courses";

async function CourseCards() {
  const courses = await getCourses();

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => {
        const step = courses.filter((c) => c.path === course.path).indexOf(course) + 1;

        return (
          <article key={course.slug} className="hero-glass card-glass rounded-3xl p-6">
            <div className="hero-glass-content flex flex-col">
              <p className="text-sm text-accent">
                {course.path} · Step {step}
              </p>
              <h3 className="mt-2 text-2xl font-semibold">{course.title}</h3>
              <p className="mb-6 mt-2 text-white">{course.description}</p>
              <div className="mt-auto">
                {course.lessons.length > 0 ? (
                  <Link href={`/courses/${course.slug}`} className="btn">
                    Start reading
                  </Link>
                ) : (
                  <p className="py-3 text-center text-white">Coming soon</p>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen pb-16">
      <HeroBackground />
      <Navbar />

      <div className="relative z-10 px-3 md:pl-28 md:pr-12">
        <div className="w-full">
          <section className="hero-glass mt-6 rounded-[26px] md:mt-14 md:rounded-[38px]">
            <div className="hero-glass-content flex min-h-[420px] flex-col justify-center px-6 py-10 md:min-h-[600px] md:px-16">
              <h1 className="text-[clamp(2.8rem,6vw,5.6rem)] font-semibold leading-none tracking-tight">
                Read. Learn.
                <span className="block text-accent">Keep going.</span>
              </h1>
              <p className="mt-6 text-lg text-white">Our courses, in one place.</p>
            </div>
          </section>

          <section id="courses" className="scroll-mt-6 pt-16">
            <h2 className="mb-6 text-3xl font-semibold">Courses</h2>
            <Suspense fallback={<p className="text-white">Loading courses...</p>}>
              <CourseCards />
            </Suspense>
          </section>
        </div>
      </div>
    </main>
  );
}
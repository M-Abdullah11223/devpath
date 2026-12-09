import { Suspense } from "react";
import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import CourseReader from "@/components/CourseReader";
import { getCourse } from "@/lib/courses";

async function Course({ params }) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();
  return <CourseReader key={slug} course={course} />;
}

export default function CoursePage({ params }) {
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_80%_0%,rgba(46,158,79,0.25),transparent_55%)]">
      <Navbar />
      <Suspense fallback={<p className="p-6">Loading...</p>}>
        <Course params={params} />
      </Suspense>
    </main>
  );
}
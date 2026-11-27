"use client";

import { useApi } from "@/lib/api";
import type { CourseSummary } from "@/lib/types";
import CourseCard, { CourseCardSkeleton } from "./CourseCard";

export default function FeaturedCourses() {
  const { data, error } = useApi<{ courses: CourseSummary[] }>("/courses");

  if (error) {
    return (
      <p className="card p-6 text-center text-sm text-muted">
        Kurslarni yuklab bo'lmadi: {error}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {data
        ? data.courses.slice(0, 3).map((c) => <CourseCard key={c.id} course={c} />)
        : Array.from({ length: 3 }, (_, i) => <CourseCardSkeleton key={i} />)}
    </div>
  );
}

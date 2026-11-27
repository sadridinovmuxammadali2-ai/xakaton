import Link from "next/link";
import { Clock, Star, Users } from "lucide-react";
import type { CourseSummary } from "@/lib/types";
import { paletteOf } from "@/lib/course-theme";

export default function CourseCard({ course }: { course: CourseSummary }) {
  const p = paletteOf(course.color);
  return (
    <Link
      href={`/courses/${course.id}`}
      className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-2xl"
    >
      <div className={`relative h-36 overflow-hidden bg-linear-to-br ${p.grad}`}>
        <div className="absolute -right-8 -top-8 size-36 rounded-full bg-white/15" />
        <div className="absolute -bottom-10 left-6 size-28 rounded-full bg-white/10" />
        <span className="absolute left-5 top-5 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur">
          {course.category}
        </span>
        <span className="absolute bottom-3 right-5 text-6xl drop-shadow-lg transition duration-300 group-hover:scale-110 group-hover:-rotate-6">
          {course.emoji}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-2">
          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${p.soft}`}>{course.level}</span>
          <span className="flex items-center gap-1 text-xs font-semibold text-amber-500">
            <Star className="size-3.5 fill-current" /> {course.rating}
          </span>
        </div>
        <h3 className="text-lg font-extrabold leading-snug tracking-tight">{course.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-muted">{course.subtitle}</p>

        <div className="mt-auto pt-5">
          {course.enrolled ? (
            <div>
              <div className="mb-1.5 flex justify-between text-xs font-semibold">
                <span className="text-muted">
                  {course.done}/{course.lessonCount} dars
                </span>
                <span className={p.text}>{course.percent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className={`h-full rounded-full ${p.bar}`} style={{ width: `${course.percent}%` }} />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-xs font-medium text-muted">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" /> {course.lessonCount} dars · {course.minutes} daq
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="size-3.5" /> {course.students.toLocaleString("en-US").replace(/,/g, " ")}
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

export function CourseCardSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton h-36 !rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-6 w-4/5" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    </div>
  );
}

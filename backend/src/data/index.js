import python from "./courses/python.js";
import web from "./courses/web.js";
import ai from "./courses/ai.js";
import cyber from "./courses/cyber.js";
import ielts from "./courses/ielts.js";
import finance from "./courses/finance.js";

export const courses = [python, web, ai, cyber, ielts, finance];

export const getCourse = (id) => courses.find((c) => c.id === id);

export const getLesson = (course, lessonId) =>
  course?.lessons.find((l) => l.id === lessonId);

export const categories = [...new Set(courses.map((c) => c.category))];

/** Kurs ro'yxati uchun yengil ko'rinish (dars kontentisiz). */
export function courseSummary(course) {
  const { lessons, outcomes, description, instructor, ...rest } = course;
  return {
    ...rest,
    instructor,
    lessonCount: lessons.length,
    minutes: lessons.reduce((s, l) => s + l.minutes, 0),
  };
}

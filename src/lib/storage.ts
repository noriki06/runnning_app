import { SavedCourse } from "@/types";

const STORAGE_KEY = "running_courses";

export function getSavedCourses(): SavedCourse[] {
  if (typeof window === "undefined") return [];
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data) as SavedCourse[];
  } catch {
    return [];
  }
}

export function saveCourse(course: SavedCourse): void {
  const courses = getSavedCourses();
  courses.unshift(course);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

export function deleteCourse(id: string): void {
  const courses = getSavedCourses().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

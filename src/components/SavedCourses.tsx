"use client";

import { SavedCourse, PURPOSE_LABELS } from "@/types";
import { deleteCourse } from "@/lib/storage";

interface SavedCoursesProps {
  courses: SavedCourse[];
  onDelete: (id: string) => void;
  onSelect: (course: SavedCourse) => void;
}

export default function SavedCourses({
  courses,
  onDelete,
  onSelect,
}: SavedCoursesProps) {
  if (courses.length === 0) {
    return (
      <div className="text-center text-sm text-gray-400 py-8">
        保存されたコースはありません
      </div>
    );
  }

  const handleDelete = (id: string) => {
    deleteCourse(id);
    onDelete(id);
  };

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-gray-900">保存済みコース</h3>
      {courses.map((course) => {
        const distKm = (course.result.distance / 1000).toFixed(1);
        const durMin = Math.round(course.result.duration / 60);
        const date = new Date(course.createdAt).toLocaleDateString("ja-JP");

        return (
          <div
            key={course.id}
            className="rounded-lg border border-gray-200 bg-white p-3 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-medium text-gray-900 truncate">
                  {course.input.location}
                </div>
                <div className="text-xs text-gray-500">
                  {PURPOSE_LABELS[course.input.purpose]} /{" "}
                  {course.input.isLoop ? "周回" : "片道"} / {distKm}km / 約
                  {durMin}分
                </div>
                <div className="text-xs text-gray-400 mt-1">{date}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onSelect(course)}
                className="flex-1 rounded-md bg-blue-50 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-100 transition-colors"
              >
                地図で表示
              </button>
              <button
                onClick={() => handleDelete(course.id)}
                className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
              >
                削除
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

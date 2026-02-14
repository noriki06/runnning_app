"use client";

import { CourseResult, CourseInput, SavedCourse } from "@/types";
import { saveCourse } from "@/lib/storage";

interface CourseInfoProps {
  result: CourseResult;
  input: CourseInput;
  onSaved: () => void;
}

export default function CourseInfo({ result, input, onSaved }: CourseInfoProps) {
  const distanceKm = (result.distance / 1000).toFixed(1);
  const durationMin = Math.round(result.duration / 60);

  const handleSave = () => {
    const route = result.route.routes[0];
    const encodedPath = route.overview_polyline;
    const startLeg = route.legs[0];

    const saved: SavedCourse = {
      id: crypto.randomUUID(),
      input,
      result: {
        distance: result.distance,
        duration: result.duration,
        description: result.description,
        encodedPath,
        startLat: startLeg.start_location.lat(),
        startLng: startLeg.start_location.lng(),
      },
      createdAt: new Date().toISOString(),
    };

    saveCourse(saved);
    onSaved();
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
      <h3 className="font-semibold text-gray-900">コース情報</h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-blue-50 p-3 text-center">
          <div className="text-2xl font-bold text-blue-600">{distanceKm}</div>
          <div className="text-xs text-gray-500">km</div>
        </div>
        <div className="rounded-lg bg-green-50 p-3 text-center">
          <div className="text-2xl font-bold text-green-600">{durationMin}</div>
          <div className="text-xs text-gray-500">分（推定）</div>
        </div>
      </div>

      <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
        {result.description}
      </p>

      <button
        onClick={handleSave}
        className="w-full rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
      >
        このコースを保存
      </button>
    </div>
  );
}

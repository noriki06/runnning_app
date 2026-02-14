"use client";

import { useState } from "react";
import { CourseInput, Purpose, PURPOSE_LABELS } from "@/types";

interface CourseFormProps {
  onSubmit: (input: CourseInput) => void;
  isLoading: boolean;
}

export default function CourseForm({ onSubmit, isLoading }: CourseFormProps) {
  const [location, setLocation] = useState("");
  const [distance, setDistance] = useState(5);
  const [purpose, setPurpose] = useState<Purpose>("fat_burn");
  const [isLoop, setIsLoop] = useState(true);
  const [isLocating, setIsLocating] = useState(false);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("お使いのブラウザは位置情報に対応していません");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation(
          `${position.coords.latitude}, ${position.coords.longitude}`
        );
        setIsLocating(false);
      },
      (error) => {
        alert("位置情報の取得に失敗しました: " + error.message);
        setIsLocating(false);
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) {
      alert("場所を入力してください");
      return;
    }
    onSubmit({ location: location.trim(), distance, purpose, isLoop });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          出発地点
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="住所・駅名・ランドマーク"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
          />
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            disabled={isLocating}
            className="shrink-0 rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            {isLocating ? "取得中..." : "現在地"}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          距離: {distance}km
        </label>
        <input
          type="range"
          min={1}
          max={42}
          step={1}
          value={distance}
          onChange={(e) => setDistance(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>1km</span>
          <span>10km</span>
          <span>21km</span>
          <span>42km</span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          目的
        </label>
        <select
          value={purpose}
          onChange={(e) => setPurpose(e.target.value as Purpose)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
        >
          {(Object.entries(PURPOSE_LABELS) as [Purpose, string][]).map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            )
          )}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          コースタイプ
        </label>
        <div className="flex rounded-lg border border-gray-300 overflow-hidden">
          <button
            type="button"
            onClick={() => setIsLoop(true)}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              isLoop
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            周回
          </button>
          <button
            type="button"
            onClick={() => setIsLoop(false)}
            className={`flex-1 py-2 text-sm font-medium transition-colors ${
              !isLoop
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            片道
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {isLoading ? "コースを検索中..." : "コースを検索"}
      </button>
    </form>
  );
}

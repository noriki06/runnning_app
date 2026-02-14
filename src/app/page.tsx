"use client";

import { useState, useEffect, useCallback } from "react";
import { loadGoogleMaps } from "@/lib/google-maps";
import { generateRoute } from "@/lib/route-generator";
import { getSavedCourses } from "@/lib/storage";
import CourseForm from "@/components/CourseForm";
import MapView from "@/components/MapView";
import CourseInfo from "@/components/CourseInfo";
import SavedCourses from "@/components/SavedCourses";
import { CourseInput, CourseResult, SavedCourse } from "@/types";

export default function Home() {
  const [mapsApi, setMapsApi] = useState<typeof google.maps | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courseResult, setCourseResult] = useState<CourseResult | null>(null);
  const [courseInput, setCourseInput] = useState<CourseInput | null>(null);
  const [savedCourses, setSavedCourses] = useState<SavedCourse[]>([]);
  const [activeTab, setActiveTab] = useState<"search" | "saved">("search");

  useEffect(() => {
    loadGoogleMaps()
      .then(setMapsApi)
      .catch((err) => setError("Google Maps の読み込みに失敗しました: " + err.message));
  }, []);

  useEffect(() => {
    setSavedCourses(getSavedCourses());
  }, []);

  const handleSearch = useCallback(
    async (input: CourseInput) => {
      if (!mapsApi) return;
      setIsLoading(true);
      setError(null);
      setCourseResult(null);

      try {
        const result = await generateRoute(input, mapsApi);
        setCourseResult(result);
        setCourseInput(input);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "コースの生成に失敗しました"
        );
      } finally {
        setIsLoading(false);
      }
    },
    [mapsApi]
  );

  const handleSaved = () => {
    setSavedCourses(getSavedCourses());
  };

  const handleDeleteCourse = (id: string) => {
    setSavedCourses((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSelectSavedCourse = useCallback(
    async (course: SavedCourse) => {
      if (!mapsApi) return;
      setActiveTab("search");
      setIsLoading(true);
      setError(null);

      try {
        const result = await generateRoute(course.input, mapsApi);
        setCourseResult(result);
        setCourseInput(course.input);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "コースの再表示に失敗しました"
        );
      } finally {
        setIsLoading(false);
      }
    },
    [mapsApi]
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <h1 className="text-lg font-bold text-gray-900">
            Running Course Finder
          </h1>
          <p className="text-xs text-gray-500">
            ランニングコースを見つけよう
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Left panel */}
          <div className="w-full lg:w-[380px] shrink-0 space-y-4">
            {/* Tabs (mobile) */}
            <div className="flex lg:hidden rounded-lg border border-gray-200 overflow-hidden">
              <button
                onClick={() => setActiveTab("search")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  activeTab === "search"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600"
                }`}
              >
                コース検索
              </button>
              <button
                onClick={() => setActiveTab("saved")}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${
                  activeTab === "saved"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600"
                }`}
              >
                保存済み ({savedCourses.length})
              </button>
            </div>

            {/* Search panel */}
            <div
              className={`${
                activeTab === "search" ? "block" : "hidden lg:block"
              }`}
            >
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <CourseForm onSubmit={handleSearch} isLoading={isLoading} />
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 mt-4">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {courseResult && courseInput && (
                <div className="mt-4">
                  <CourseInfo
                    result={courseResult}
                    input={courseInput}
                    onSaved={handleSaved}
                  />
                </div>
              )}
            </div>

            {/* Saved courses panel */}
            <div
              className={`${
                activeTab === "saved" ? "block" : "hidden lg:block"
              }`}
            >
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <SavedCourses
                  courses={savedCourses}
                  onDelete={handleDeleteCourse}
                  onSelect={handleSelectSavedCourse}
                />
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="flex-1 min-h-[400px] lg:min-h-[calc(100vh-120px)]">
            <MapView
              mapsApi={mapsApi}
              directionsResult={courseResult?.route ?? null}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

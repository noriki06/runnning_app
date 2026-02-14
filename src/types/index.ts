export type Purpose = "fat_burn" | "speed" | "scenic" | "hill";

export const PURPOSE_LABELS: Record<Purpose, string> = {
  fat_burn: "脂肪燃焼",
  speed: "スピード練習",
  scenic: "景色重視",
  hill: "坂道トレーニング",
};

export interface CourseInput {
  location: string;
  distance: number; // km
  purpose: Purpose;
  isLoop: boolean;
}

export interface CourseResult {
  route: google.maps.DirectionsResult;
  distance: number; // meters
  duration: number; // seconds
  description: string;
}

export interface SavedCourse {
  id: string;
  input: CourseInput;
  result: {
    distance: number;
    duration: number;
    description: string;
    encodedPath: string;
    startLat: number;
    startLng: number;
  };
  createdAt: string;
}

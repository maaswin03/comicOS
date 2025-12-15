export type CreationMode = "simple" | "pro";
export type ViewMode = "create" | "edit";
export type ActiveTab = "setting" | "atmosphere" | "style" | "composition";

export interface Environment {
  id: string;
  name: string;
  description: string;
  image_url: string;
  structured_prompt: unknown;
  is_in_library: boolean;
  is_public: boolean;
  creation_mode: CreationMode;
  is_hdr?: boolean;
  color_depth?: string;
  mood?: string;
}

export interface ProFormData {
  // Setting Tab
  name: string;
  locationType: string;
  setting: string;
  era: string;
  scale: string;
  architectureStyle: string;
  materials: string;
  
  // Atmosphere Tab
  timeOfDay: string;
  weather: string;
  season: string;
  temperature: string;
  mood: string;
  ambiance: string;
  
  // Style Tab
  artStyle: string;
  colorPalette: string;
  lighting: string;
  lightDirection: string;
  lightIntensity: string;
  shadows: string;
  contrast: string;
  saturation: string;
  
  // Composition Tab
  cameraAngle: string;
  cameraDistance: string;
  focalPoint: string;
  depth: string;
  perspective: string;
  foregroundElements: string;
  backgroundElements: string;
}

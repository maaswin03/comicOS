export type CreationMode = "simple" | "pro";
export type ViewMode = "create" | "edit";
export type ActiveTab = "appearance" | "clothing" | "style" | "pose";

export interface Character {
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
}

export interface ProFormData {
  speciesAnchor: string;
  name: string;
  characterType: string;
  age: string;
  gender: string;
  bodyType: string;
  height: string;
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  eyeColor: string;
  facialFeatures: string;
  distinctiveFeatures: string;
  personalityTrait: string;
  outfit: string;
  outfitColor: string;
  topShirt: string;
  bottomPants: string;
  outerwear: string;
  footwear: string;
  accessories: string;
  background: string;
  artStyle: string;
  colorPalette: string;
  lineWeight: string;
  lighting: string;
  atmosphere: string;
  mood: string;
  expression: string;
  pose: string;
  cameraAngle: string;
  cameraDistance: string;
  shotType: string;
  detail: string;
}

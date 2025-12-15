// types/database.ts

export interface CreationProgress {
  mode: 'manual' | 'ai';
  current_step: 'details' | 'characters' | 'story' | 'generate' | 'editor' | 'environments' | 'panels' | 'review';
  completed_steps: string[];
  steps_data: {
    characters_count: number;
    environments_count: number;
    pages_count: number;
    panels_count: number;
  };
  story_input?: string;
  panel_count_preference?: string;
  enable_hdr?: boolean;
}

export interface Project {
  id: string;
  user_id: string;
  title: string;
  summary: string;
  cover_image_url?: string;
  genre?: string;
  tags?: string[];
  target_audience?: string;
  art_style?: string;
  tone?: string;
  privacy_status: 'public' | 'private' | 'unlisted';
  status: 'draft' | 'published' | 'archived';
  completion_status: 'draft' | 'published';
  creation_progress: CreationProgress;
  views_count: number;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  published_at?: string;
}

export interface Character {
  id: string;
  user_id: string;
  project_id?: string;
  name: string;
  description?: string;
  image_url: string;
  seed?: number;
  original_prompt: string;
  structured_prompt: BriaStructuredPrompt; // FIBO's structured prompt JSON
  is_in_library: boolean;
  is_public: boolean;
  creation_mode: 'simple' | 'pro';
  version: number;
  created_at: string;
  updated_at: string;
}

export interface Environment {
  id: string;
  user_id: string;
  project_id?: string;
  name: string;
  description?: string;
  image_url: string;
  seed?: number;
  original_prompt: string;
  structured_prompt: BriaStructuredPrompt; // FIBO's structured prompt JSON
  is_in_library: boolean;
  is_public: boolean;
  creation_mode: 'simple' | 'pro';
  version: number;
  created_at: string;
  updated_at: string;
}

export interface Page {
  id: string;
  project_id: string;
  title?: string;
  page_number: number;
  status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
}

export interface Panel {
  id: string;
  page_id: string;
  panel_number: number;
  image_url: string;
  seed?: number;
  
  // Complete FIBO prompt (merged character + environment + panel-specific details)
  prompt: BriaStructuredPrompt;
  
  // Asset references (for tracking which assets were used)
  character_ids?: string[];
  environment_id?: string;
  
  // Speech bubbles (rendered as UI overlays, NOT part of FIBO generation)
  bubbles: SpeechBubble[];
  
  creation_mode: 'simple' | 'pro';
  created_at: string;
  updated_at: string;
}

export interface SpeechBubble {
  text: string;
  position: { x: number; y: number };
  style: 'normal' | 'scared' | 'angry' | 'thought' | 'whisper' | 'shout';
  character_id?: string;
}

// FIBO/Bria Structured Prompt (from API response)
export interface BriaStructuredPrompt {
  aesthetics?: {
    aesthetic_score?: string;
    color_palette?: string;
    lighting?: string;
    [key: string]: unknown;
  };
  composition?: {
    camera_angle?: string;
    shot_type?: string;
    framing?: string;
    [key: string]: unknown;
  };
  subject?: {
    description?: string;
    action?: string;
    emotion?: string;
    [key: string]: unknown;
  };
  environment?: {
    setting?: string;
    time_of_day?: string;
    weather?: string;
    [key: string]: unknown;
  };
  style_medium?: string;
  [key: string]: unknown; // Allow additional FIBO fields
}

// API Response Types
export interface GenerateImageResponse {
  request_id: string;
  status: string;
  url: string;
  seed?: number;
  structured_prompt: string; // JSON string from FIBO
}

// Project Statistics
export interface ProjectLike {
  id: string;
  project_id: string;
  user_id: string;
  created_at: string;
}

export interface ProjectComment {
  id: string;
  project_id: string;
  user_id: string;
  comment_text: string;
  parent_comment_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectView {
  id: string;
  project_id: string;
  user_id?: string;
  last_page_viewed: number;
  created_at: string;
  updated_at: string;
}

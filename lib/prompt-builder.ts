/**
 * Structured Prompt Builder Utility
 * Extracts concise visual descriptions from structured_prompt objects
 * Matches AI mode's successful prompt construction
 */

interface StructuredPromptObject {
  short_description?: string;
  objects?: Array<{
    description?: string;
    shape_and_color?: string;
    appearance_details?: string;
    pose?: string;
    action?: string;
    expression?: string;
  }>;
  background_setting?: string;
  lighting?: {
    conditions?: string;
  };
  aesthetics?: {
    mood_atmosphere?: string;
    color_scheme?: string;
  };
}

/**
 * Extract ONLY the most essential description from character
 * Priority: short_description only (like AI mode)
 */
export function extractCharacterDescription(
  structuredPrompt: unknown,
  maxLength: number = 100
): string {
  if (!structuredPrompt || typeof structuredPrompt !== 'object') {
    return '';
  }

  const sp = structuredPrompt as StructuredPromptObject;

  // ONLY use short_description - this is what AI mode does
  if (sp.short_description) {
    return sp.short_description.substring(0, maxLength);
  }

  return '';
}

/**
 * Extract ONLY the most essential description from environment
 * Priority: short_description only (like AI mode)
 */
export function extractEnvironmentDescription(
  structuredPrompt: unknown,
  maxLength: number = 100
): string {
  if (!structuredPrompt || typeof structuredPrompt !== 'object') {
    return '';
  }

  const sp = structuredPrompt as StructuredPromptObject;

  // ONLY use short_description - this is what AI mode does
  if (sp.short_description) {
    return sp.short_description.substring(0, maxLength);
  }

  return '';
}

/**
 * Build complete panel generation prompt
 * SIMPLIFIED to match AI mode's successful approach
 */
export function buildPanelPrompt(params: {
  sceneDescription: string;
  characters: Array<{ id: string; name: string; structured_prompt?: unknown }>;
  characterDialogues: Record<string, string>;
  environment: { id: string; name: string; structured_prompt?: unknown };
  narration?: string;
  cameraAngle?: string;
  cameraDistance?: string;
  lighting?: string;
  mood?: string;
  colorGrading?: string;
  artStyle?: string;
  detailLevel?: string;
  panelComposition?: string;
}): string {
  const parts: string[] = [];

  // 1. Scene description (main context)
  parts.push(params.sceneDescription);

  // 2. Characters - ONLY short descriptions
  if (params.characters.length > 0) {
    params.characters.forEach(char => {
      const description = extractCharacterDescription(char.structured_prompt, 80);
      if (description) {
        // Just add the character description, no "Character:" prefix
        parts.push(description);
      } else {
        // Fallback to name only
        parts.push(char.name);
      }
    });
  }

  // 3. Environment - ONLY short description
  const envDescription = extractEnvironmentDescription(
    params.environment.structured_prompt,
    80
  );
  if (envDescription) {
    parts.push(envDescription);
  } else {
    parts.push(params.environment.name);
  }

  // 4. Additional parameters (only if specified)
  if (params.cameraAngle) parts.push(params.cameraAngle);
  if (params.cameraDistance) parts.push(params.cameraDistance);
  if (params.lighting) parts.push(params.lighting);
  if (params.mood) parts.push(params.mood);
  if (params.artStyle) parts.push(params.artStyle);

  // Join with commas - keep it simple
  return parts.filter(p => p.trim()).join(', ');
}

/**
 * Validate prompt length
 */
export function validatePromptLength(prompt: string): {
  length: number;
  isValid: boolean;
  warning?: string;
} {
  const length = prompt.length;
  
  if (length > 1500) {
    return {
      length,
      isValid: false,
      warning: `Prompt too long (${length} chars). Maximum 1500 characters.`
    };
  }
  
  if (length > 1000) {
    return {
      length,
      isValid: true,
      warning: `Prompt is long (${length} chars). Consider simplifying.`
    };
  }
  
  return {
    length,
    isValid: true
  };
}

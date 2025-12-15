// lib/progress-tracker.ts
import { CreationProgress } from '@/types/database';
import { createClient } from '@/lib/supabase/client';

/**
 * Get the current step URL based on progress (where user should resume)
 */
export function getNextStepUrl(projectId: string, progress: CreationProgress): string {
  const { mode, current_step } = progress;

  // current_step represents where the user should GO next
  // So we return the URL for the current_step, not the next one
  
  if (mode === 'ai') {
    // AI Mode workflow: details → story → generate → editor → export
    switch (current_step) {
      case 'details':
        return `/create/details?mode=ai`;
      case 'story':
        return `/create/story?projectId=${projectId}`;
      case 'generate':
        return `/create/generate?projectId=${projectId}`;
      case 'review': // Legacy step - treat as generate
        return `/create/generate?projectId=${projectId}`;
      case 'editor':
        return `/editor/${projectId}`;
      default:
        return `/create/story?projectId=${projectId}`;
    }
  } else {
    // Manual Mode workflow: details → characters → environments → panels → editor → export
    switch (current_step) {
      case 'details':
        return `/create/details?mode=manual`;
      case 'characters':
        return `/create/characters?projectId=${projectId}`;
      case 'environments':
        return `/create/environments?projectId=${projectId}`;
      case 'panels':
        return `/create/panels?projectId=${projectId}`;
      case 'editor':
        return `/editor/${projectId}`;
      default:
        return `/create/characters?projectId=${projectId}`;
    }
  }
}

/**
 * Update project progress when a step is completed
 */
export async function updateProgress(
  projectId: string,
  step: CreationProgress['current_step'],
  stepData?: Partial<CreationProgress['steps_data']>
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = createClient();

    // Fetch current progress
    const { data: project, error: fetchError } = await supabase
      .from('projects')
      .select('creation_progress')
      .eq('id', projectId)
      .single();

    if (fetchError) throw fetchError;

    const currentProgress = project.creation_progress as CreationProgress;
    
    // Update completed steps
    const completedSteps = [...currentProgress.completed_steps];
    if (!completedSteps.includes(step)) {
      completedSteps.push(step);
    }

    // Determine next step
    const nextStep = getNextStep(currentProgress.mode, step);

    // Update steps data
    const updatedStepsData = {
      ...currentProgress.steps_data,
      ...stepData
    };

    const updatedProgress: CreationProgress = {
      ...currentProgress,
      current_step: nextStep,
      completed_steps: completedSteps,
      steps_data: updatedStepsData
    };

    // Save to database
    const { error: updateError } = await supabase
      .from('projects')
      .update({
        creation_progress: updatedProgress,
        updated_at: new Date().toISOString()
      })
      .eq('id', projectId);

    if (updateError) throw updateError;

    return { success: true };
  } catch (error: unknown) {
    console.error('Progress update error:', error);
    return { success: false, error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Get the next step in the workflow
 */
function getNextStep(mode: 'ai' | 'manual', currentStep: CreationProgress['current_step']): CreationProgress['current_step'] {
  if (mode === 'ai') {
    const aiFlow: CreationProgress['current_step'][] = ['details', 'story', 'generate', 'editor'];
    const currentIndex = aiFlow.indexOf(currentStep);
    return aiFlow[currentIndex + 1] || 'editor';
  } else {
    const manualFlow: CreationProgress['current_step'][] = [
      'details',
      'characters',
      'environments',
      'panels',
      'editor'
    ];
    const currentIndex = manualFlow.indexOf(currentStep);
    return manualFlow[currentIndex + 1] || 'editor';
  }
}

/**
 * Get progress percentage (0-100)
 */
export function getProgressPercentage(progress: CreationProgress): number {
  const { mode, completed_steps } = progress;
  
  const totalSteps = mode === 'ai' ? 4 : 5; // AI: details, story, generate, editor → export | Manual: details, characters, environments, panels, editor → export
  const completedCount = completed_steps.length;
  
  return Math.round((completedCount / totalSteps) * 100);
}

/**
 * Get human-readable progress description
 */
export function getProgressDescription(progress: CreationProgress): string {
  const { mode, current_step, completed_steps } = progress;
  const totalSteps = mode === 'ai' ? 4 : 5;
  const percentage = getProgressPercentage(progress);
  
  const stepNames: Record<CreationProgress['current_step'], string> = {
    details: 'Project Details',
    characters: 'Character Creation',
    environments: 'Environment Creation',
    panels: 'Panel Creation',
    story: 'Story Generation',
    generate: 'Generating Panels',
    editor: 'Ready to Edit',
    // Legacy step
    review: 'Review'
  };

  return `${percentage}% Complete - ${stepNames[current_step]}`;
}

/**
 * Check if a project is complete
 */
export function isProjectComplete(progress: CreationProgress): boolean {
  return progress.current_step === 'editor' && progress.completed_steps.includes('editor');
}

'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef, Suspense } from 'react';
import Sidebar from '@/components/ui/Sidebar';
import Header from '@/components/ui/Header';
import { useSidebar } from '@/lib/sidebar-context';
import { createClient } from '@/lib/supabase/client';
import Groq from 'groq-sdk';
import type { Project, Character, Environment } from '@/types/database';

type GenerationStep = 
  | 'analyzing' 
  | 'characters' 
  | 'environments' 
  | 'panels' 
  | 'generating-images'
  | 'complete'
  | 'error';

interface CharacterResult {
  name: string;
  description: string;
  role: string;
}

interface EnvironmentResult {
  name: string;
  description: string;
  mood: string;
}

interface PanelMetaResult {
  panel_number: number;
  scene_description: string;
  characters_present: Array<{
    name: string;
    position: string;
    expression: string;
    action: string;
  }>;
  environment: string;
  camera_angle: string;
  dialogue_text?: string;
  narration_text?: string;
}

interface PanelRecord {
  id: string;
  page_id: string;
  panel_number: number;
  image_url: string;
  prompt: Record<string, unknown>;
  seed?: number;
}

function GenerateProjectContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get('projectId');
  const { isMinimized } = useSidebar();
  
  const [project, setProject] = useState<Project | null>(null);
  const [currentStep, setCurrentStep] = useState<GenerationStep>('analyzing');
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Initializing AI...');
  const [characters, setCharacters] = useState<CharacterResult[]>([]);
  const [environments, setEnvironments] = useState<EnvironmentResult[]>([]);
  const [panels, setPanels] = useState<PanelMetaResult[]>([]);
  const [generatedPanels, setGeneratedPanels] = useState<number>(0);
  const [totalPanels, setTotalPanels] = useState<number>(0);
  const [error, setError] = useState('');
  const hasStartedRef = useRef(false);
  const [savedCharactersCount, setSavedCharactersCount] = useState(0);
  const [savedEnvironmentsCount, setSavedEnvironmentsCount] = useState(0);
  const [savedPanelsCount, setSavedPanelsCount] = useState(0);

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const retryWithBackoff = async <T,>(fn: () => Promise<T>, maxRetries = 3): Promise<T> => {
    let lastError: Error | null = null;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        const isRateLimit = lastError.message?.includes('429');
        const isLastRetry = i === maxRetries - 1;
        
        if (isLastRetry || !isRateLimit) {
          throw lastError;
        }
        
        const waitTime = Math.pow(2, i + 1) * 1000;
        await delay(waitTime);
      }
    }
    
    throw lastError || new Error('Retry failed');
  };

  const callGroqWithFallback = async (
    messages: { role: 'user' | 'system'; content: string }[],
    maxTokens = 2000
  ): Promise<string> => {
    const models = [
      'llama-3.3-70b-versatile',
      'llama-3.1-8b-instant',
      'mixtral-8x7b-32768'
    ];
    
    const groq = new Groq({
      apiKey: process.env.NEXT_PUBLIC_GROQ_API_KEY,
      dangerouslyAllowBrowser: true
    });

    let lastError: Error | null = null;

    for (const model of models) {
      for (let retry = 0; retry < 2; retry++) {
        try {
          const completion = await groq.chat.completions.create({
            messages,
            model,
            temperature: 0.7,
            max_tokens: maxTokens,
          });

          const response = completion.choices[0]?.message?.content;
          if (response) {
            return response;
          }
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err));
          const isRateLimit = lastError.message?.includes('429');
          
          if (isRateLimit && retry < 1) {
            await delay(2000);
            continue;
          }
          break;
        }
      }
    }

    throw lastError || new Error('All Groq models failed');
  };

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const startGeneration = async (projectData: Project) => {
      try {
        const storyInput = projectData.creation_progress?.story_input;
        const panelCountPref = projectData.creation_progress?.panel_count_preference || 'auto';

        if (!storyInput) {
          throw new Error('No story input found');
        }

        setCurrentStep('analyzing');
        setStatusMessage('Analyzing story and extracting characters...');
        setProgress(5);

        const extractedCharacters = await extractCharacters(storyInput);
        setCharacters(extractedCharacters);
        
        if (extractedCharacters.length === 0) {
          throw new Error('No characters found in story. Please provide a story with characters.');
        }
        setProgress(10);

        setCurrentStep('characters');
        setStatusMessage(`Generating ${extractedCharacters.length} characters...`);
        setProgress(15);

        const savedCharacters = await generateCharacters(projectData.id, extractedCharacters, projectData);
        setSavedCharactersCount(savedCharacters.length);
        setProgress(30);

        setStatusMessage('Extracting environments from story...');
        setProgress(35);

        const extractedEnvironments = await extractEnvironments(storyInput);
        setEnvironments(extractedEnvironments);
        
        if (extractedEnvironments.length === 0) {
          throw new Error('No environments found in story. Please describe locations in your story.');
        }
        setProgress(40);

        setCurrentStep('environments');
        setStatusMessage(`Creating ${extractedEnvironments.length} environments...`);
        setProgress(45);

        const savedEnvironments = await generateEnvironments(projectData.id, extractedEnvironments, projectData);
        setSavedEnvironmentsCount(savedEnvironments.length);
        setProgress(55);

        setStatusMessage('Creating panel structure...');
        setProgress(60);

        const panelMeta = await generatePanelMeta(storyInput, panelCountPref, extractedCharacters, extractedEnvironments);
        
        if (panelMeta.length === 0) {
          throw new Error('Failed to create panel structure. Please try again.');
        }
        setPanels(panelMeta);
        setTotalPanels(panelMeta.length);
        setProgress(65);

        setCurrentStep('panels');
        setStatusMessage('Saving panel structure...');

        const panelRecords = await createPanelRecords(projectData.id, panelMeta);
        setSavedPanelsCount(panelRecords.length);
        setProgress(70);

        setCurrentStep('generating-images');
        await generatePanelImages(panelRecords, projectData, panelMeta, savedCharacters, savedEnvironments);

        setCurrentStep('complete');
        setStatusMessage('Comic generation complete!');
        setProgress(100);

        const supabase = createClient();
        const { data: currentProject } = await supabase
          .from('projects')
          .select('creation_progress')
          .eq('id', projectData.id)
          .single();

        if (currentProject) {
          const currentProgress = currentProject.creation_progress;
          await supabase
            .from('projects')
            .update({
              creation_progress: {
                ...currentProgress,
                current_step: 'editor',
                completed_steps: [...new Set([...currentProgress.completed_steps, 'generate'])]
              }
            })
            .eq('id', projectData.id);
        }

        setTimeout(() => {
          router.push(`/editor/${projectData.id}`);
        }, 2000);

      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to generate comic';
        setCurrentStep('error');
        setError(errorMessage);
        setProgress(0);
      }
    };
    if (!projectId) {
      router.push('/create');
      return;
    }

    const fetchProjectAndGenerate = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (error || !data) {
        router.push('/create');
        return;
      }

      setProject(data as Project);
      
      await startGeneration(data as Project);
    };

    fetchProjectAndGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, router]);

  const extractCharacters = async (story: string): Promise<CharacterResult[]> => {
    const prompt = `You are a comic book character analyzer. Extract ALL characters from the following story with EXTREMELY detailed and consistent visual descriptions for AI image generation.

Story:
${story}

Return your analysis in this exact JSON format:
{
  "characters": [
    {
      "name": "string", 
      "description": "ULTRA-DETAILED visual description", 
      "role": "protagonist/supporting/antagonist"
    }
  ]
}

CRITICAL REQUIREMENTS for character descriptions:
1. Be EXTREMELY specific about physical features:
   - Exact age and gender
   - Precise hair color, style, and length (e.g., "shoulder-length wavy brown hair with side-swept bangs")
   - Detailed facial features (eye color, shape, nose, jawline, skin tone)
   - Body type and height (e.g., "tall athletic build, 6 feet")
   - Any distinctive marks, scars, tattoos, or accessories

2. Clothing details:
   - Exact clothing items with colors and style (e.g., "red leather jacket over white t-shirt, blue jeans, black boots")
   - Fabric textures and fit
   - Accessories like glasses, jewelry, hats

3. Character-defining features:
   - Facial hair style if applicable
   - Posture and typical expression
   - Any unique physical traits that make them instantly recognizable

4. Keep descriptions consistent - these EXACT details will be used across ALL panels

Return ONLY valid JSON, no markdown formatting or code blocks.`;

    const response = await callGroqWithFallback([{ role: 'user', content: prompt }], 2000);
    
    let cleanedResponse = response.trim();
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
    }
    
    try {
      const data = JSON.parse(cleanedResponse);
      if (!data.characters || !Array.isArray(data.characters)) {
        return [];
      }
      return data.characters;
    } catch (parseError) {
      throw new Error('Failed to extract characters from story');
    }
  };

  const extractEnvironments = async (story: string): Promise<EnvironmentResult[]> => {
    const prompt = `You are a comic book environment analyzer. Extract ALL environments/locations from the following story with EXTREMELY detailed visual descriptions for AI image generation.

Story:
${story}

Return your analysis in this exact JSON format:
{
  "environments": [
    {
      "name": "string", 
      "description": "ULTRA-DETAILED visual description", 
      "mood": "atmospheric descriptor"
    }
  ]
}

CRITICAL REQUIREMENTS for environment descriptions:
1. Specific location details:
   - Exact type of location (e.g., "modern downtown office building lobby" not just "office")
   - Architectural style and materials (glass, brick, wood, metal, etc.)
   - Size and scale of the space
   - Key structural elements and layout

2. Lighting and atmosphere:
   - Precise time of day and lighting source (e.g., "late afternoon golden sunlight streaming through tall windows")
   - Light quality: harsh/soft, warm/cool, bright/dim
   - Shadow patterns and ambient lighting
   - Weather conditions if outdoor

3. Visual elements and details:
   - Specific objects, furniture, or decorations present
   - Color palette of the environment
   - Textures and materials visible
   - Background elements that establish the setting

4. Mood descriptors should be specific:
   - Instead of "dark": "ominous with deep shadows and cold blue lighting"
   - Instead of "bright": "warm and inviting with golden afternoon light"

5. Keep descriptions consistent - these EXACT details will be used across multiple panels

Return ONLY valid JSON, no markdown formatting or code blocks.`;

    const response = await callGroqWithFallback([{ role: 'user', content: prompt }], 2000);
    
    let cleanedResponse = response.trim();
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
    }
    
    try {
      const data = JSON.parse(cleanedResponse);
      if (!data.environments || !Array.isArray(data.environments)) {
        return [];
      }
      return data.environments;
    } catch (parseError) {
      throw new Error('Failed to extract environments from story');
    }
  };

  const generatePanelMeta = async (
    story: string, 
    panelCount: string, 
    characters: CharacterResult[],
    environments: EnvironmentResult[]
  ): Promise<PanelMetaResult[]> => {
    const targetPanels = panelCount === 'auto' ? 12 : parseInt(panelCount);
    const characterNames = characters.map(c => c.name).join(', ');
    const environmentNames = environments.map(e => e.name).join(', ');

    const prompt = `You are an expert comic book panel director. Break down the following story into exactly ${targetPanels} visually compelling comic panels.

Available Characters: ${characterNames}
Available Environments: ${environmentNames}

Story:
${story}

For each panel, provide DETAILED metadata for consistent AI image generation:

Return in this exact JSON format:
{
  "panels": [
    {
      "panel_number": 1,
      "scene_description": "detailed visual description of what happens in this panel",
      "characters_present": [
        {
          "name": "EXACT character name from available characters list",
          "position": "foreground-left/foreground-center/foreground-right/background-left/background-center/background-right",
          "expression": "specific facial expression (smiling, frowning, shocked, angry, sad, determined, confused, etc.)",
          "action": "specific action being performed (standing, sitting, walking, running, pointing, looking at, etc.)"
        }
      ],
      "environment": "EXACT environment name from available environments list",
      "camera_angle": "wide shot/medium shot/close-up/extreme close-up/over the shoulder/low angle/high angle/dutch angle/birds eye view/worms eye view",
      "dialogue_text": "Character Name: Their dialogue in quotes" or null,
      "narration_text": "Brief narrator caption text" or null
    }
  ]
}

CRITICAL REQUIREMENTS:
1. Scene descriptions must be DETAILED and include:
   - Exact character positions and what they're doing
   - Key visual elements and interactions
   - Emotional tone of the scene

2. Character names MUST EXACTLY match the available characters list
3. Environment names MUST EXACTLY match the available environments list

4. For dialogue_text:
   - Format: "Character Name: Dialogue text"
   - Keep it short (max 15 words per speech bubble)
   - Use natural, conversational language
   - DO NOT include quotation marks around the dialogue itself

5. For narration_text:
   - Keep it brief (max 20 words)
   - Use for setting descriptions, time transitions, or narrator commentary
   - Write in present tense
   - DO NOT include quotation marks

6. Ensure visual variety:
   - Mix camera angles (don't use same angle repeatedly)
   - Vary character positions
   - Use appropriate environments for each scene

Return ONLY valid JSON, no markdown formatting or code blocks.`;

    const response = await callGroqWithFallback([{ role: 'user', content: prompt }], 4000);
    
    let cleanedResponse = response.trim();
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
    }
    
    try {
      const data = JSON.parse(cleanedResponse);
      if (!data.panels || !Array.isArray(data.panels)) {
        return [];
      }
      return data.panels;
    } catch (parseError) {
      throw new Error('Failed to generate panel structure');
    }
  };

  const generateCharacters = async (projectId: string, characters: CharacterResult[], projectData: Project): Promise<Character[]> => {
    const supabase = createClient();
    const savedCharacters = [];

    // Check for existing characters first to avoid duplicates
    const { data: existingChars } = await supabase
      .from('characters')
      .select('*')
      .eq('project_id', projectId);

    const existingCharNames = new Set((existingChars || []).map(c => c.name));

    for (let i = 0; i < characters.length; i++) {
      const char = characters[i];
      
      // Skip if already exists
      if (existingCharNames.has(char.name)) {
        const existing = existingChars?.find(c => c.name === char.name);
        if (existing) savedCharacters.push(existing);
        continue;
      }
      
      setStatusMessage(`Generating character ${i + 1} of ${characters.length}: ${char.name}`);
      
      try {
        const prompt = `Full body character portrait: ${char.description}. ${char.role} character. Comic book art style: ${projectData.art_style}. Professional character sheet, clean white background, highly detailed, sharp focus, consistent character design, 4K quality`;
        
        const data = await retryWithBackoff(async () => {
          const response = await fetch('/api/generate-image', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              prompt: prompt,
              width: 512,
              height: 512,
              style_reference: projectData.art_style,
              consistency_mode: 'character',
              enableHDR: projectData.creation_progress?.enable_hdr || false
            })
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`${response.status}: ${errorText}`);
          }

          return await response.json();
        });

        const imageUrl = data.url || `https://placehold.co/512x512/ff1b8d/white?text=${encodeURIComponent(char.name)}`;
        const seed = data.seed || null;
        const structuredPrompt = data.structured_prompt || {};

        const { data: charRecord, error: insertError } = await supabase.from('characters').insert({
          project_id: projectId,
          user_id: projectData.user_id,
          name: char.name,
          description: char.description,
          image_url: imageUrl,
          seed: seed,
          original_prompt: prompt,
          structured_prompt: structuredPrompt,
          creation_mode: 'simple',
          is_in_library: false,
          is_public: false
        }).select().single();

        if (!insertError && charRecord) {
          savedCharacters.push(charRecord);
        }

        if (i < characters.length - 1) {
          await delay(2000);
        }
      } catch (err) {
        const fallbackPrompt = `${char.description}, ${char.role} character`;
        const { data: charRecord } = await supabase.from('characters').insert({
          project_id: projectId,
          user_id: projectData.user_id,
          name: char.name,
          description: char.description,
          image_url: `https://placehold.co/512x512/ff1b8d/white?text=${encodeURIComponent(char.name)}`,
          seed: null,
          original_prompt: fallbackPrompt,
          structured_prompt: {},
          creation_mode: 'simple',
          is_in_library: false,
          is_public: false
        }).select().single();

        if (charRecord) {
          savedCharacters.push(charRecord);
        }
      }
    }

    return savedCharacters;
  };

  const generateEnvironments = async (projectId: string, environments: EnvironmentResult[], projectData: Project): Promise<Environment[]> => {
    const supabase = createClient();
    const savedEnvironments = [];

    // Check for existing environments first to avoid duplicates
    const { data: existingEnvs } = await supabase
      .from('environments')
      .select('*')
      .eq('project_id', projectId);

    const existingEnvNames = new Set((existingEnvs || []).map(e => e.name));

    for (let i = 0; i < environments.length; i++) {
      const env = environments[i];
      
      // Skip if already exists
      if (existingEnvNames.has(env.name)) {
        const existing = existingEnvs?.find(e => e.name === env.name);
        if (existing) savedEnvironments.push(existing);
        continue;
      }
      
      setStatusMessage(`Creating environment ${i + 1} of ${environments.length}: ${env.name}`);
      
      try {
        const prompt = `Comic book background scene: ${env.description}. Atmospheric mood: ${env.mood}. Art style: ${projectData.art_style}. Wide establishing shot, no characters, detailed environment illustration, cinematic composition, high quality, sharp details, consistent art style`;
        
        const data = await retryWithBackoff(async () => {
          const response = await fetch('/api/generate-image', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              prompt: prompt,
              width: 1024,
              height: 768,
              style_reference: projectData.art_style,
              consistency_mode: 'environment',
              enableHDR: projectData.creation_progress?.enable_hdr || false
            })
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`${response.status}: ${errorText}`);
          }

          return await response.json();
        });

        const imageUrl = data.url || `https://placehold.co/1024x768/1a1a1a/white?text=${encodeURIComponent(env.name)}`;
        const seed = data.seed || null;
        const structuredPrompt = data.structured_prompt || {};

        const { data: envRecord, error: insertError } = await supabase.from('environments').insert({
          project_id: projectId,
          user_id: projectData.user_id,
          name: env.name,
          description: env.description,
          image_url: imageUrl,
          seed: seed,
          original_prompt: prompt,
          structured_prompt: structuredPrompt,
          creation_mode: 'simple',
          is_in_library: false,
          is_public: false
        }).select().single();

        if (!insertError && envRecord) {
          savedEnvironments.push(envRecord);
        }

        if (i < environments.length - 1) {
          await delay(2000);
        }
      } catch (err) {
        const fallbackPrompt = `${env.description}, ${env.mood}`;
        const { data: envRecord } = await supabase.from('environments').insert({
          project_id: projectId,
          user_id: projectData.user_id,
          name: env.name,
          description: env.description,
          image_url: `https://placehold.co/1024x768/1a1a1a/white?text=${encodeURIComponent(env.name)}`,
          seed: null,
          original_prompt: fallbackPrompt,
          structured_prompt: {},
          creation_mode: 'simple',
          is_in_library: false,
          is_public: false
        }).select().single();

        if (envRecord) {
          savedEnvironments.push(envRecord);
        }
      }
    }

    return savedEnvironments;
  };

  const createPanelRecords = async (projectId: string, panels: PanelMetaResult[]): Promise<PanelRecord[]> => {
    const supabase = createClient();

    const { data: existingPage } = await supabase
      .from('pages')
      .select('id')
      .eq('project_id', projectId)
      .eq('page_number', 1)
      .single();

    let pageId;
    if (existingPage) {
      pageId = existingPage.id;
    } else {
      const { data: newPage, error: pageError } = await supabase
        .from('pages')
        .insert({
          project_id: projectId,
          title: 'Page 1',
          page_number: 1,
          status: 'draft'
        })
        .select()
        .single();

      if (pageError || !newPage) {
        throw new Error('Failed to create page');
      }
      pageId = newPage.id;
    }

    // Check for existing panels to avoid conflicts
    const { data: existingPanels } = await supabase
      .from('panels')
      .select('*')
      .eq('page_id', pageId);

    const existingPanelNumbers = new Set((existingPanels || []).map(p => p.panel_number));

    const panelRecords: PanelRecord[] = [];
    for (const panel of panels) {
      // Skip if panel already exists
      if (existingPanelNumbers.has(panel.panel_number)) {
        const existing = existingPanels?.find(p => p.panel_number === panel.panel_number);
        if (existing) {
          panelRecords.push(existing as PanelRecord);
        }
        continue;
      }

      const { data, error } = await supabase
        .from('panels')
        .insert({
          page_id: pageId,
          panel_number: panel.panel_number,
          image_url: 'https://placehold.co/1024x768/2d2d2d/white?text=Generating',
          prompt: {
            scene_description: panel.scene_description || '',
            characters_present: panel.characters_present || [],
            environment: panel.environment || '',
            camera_angle: panel.camera_angle || 'medium shot',
            dialogue_text: panel.dialogue_text || null,
            narration_text: panel.narration_text || null
          },
          bubbles: [],
          creation_mode: 'simple'
        })
        .select()
        .single();

      if (!error && data) {
        panelRecords.push(data as PanelRecord);
      }
    }

    return panelRecords;
  };

  const generatePanelImages = async (
    panelRecords: PanelRecord[], 
    projectData: Project, 
    panelMeta: PanelMetaResult[],
    characterRecords: Character[],
    environmentRecords: Environment[]
  ): Promise<void> => {
    const supabase = createClient();
    const total = panelRecords.length;

    for (let i = 0; i < panelRecords.length; i++) {
      const panel = panelRecords[i];
      const panelData = panelMeta[i];

      setStatusMessage(`Generating panel ${i + 1} of ${total}...`);
      setGeneratedPanels(i);
      setProgress(70 + (i / total) * 25);

      try {
        // Find environment structured prompt - FIBO uses structured prompts for consistency
        const envRecord = environmentRecords.find(e => e.name === panelData.environment);
        const envStructuredPrompt = envRecord?.structured_prompt || {};
        const envDescription = envRecord?.description || panelData.environment;

        // Build character structured prompts array - detailed descriptions ensure consistency
        const characterPrompts = panelData.characters_present.map(charMeta => {
          const charRecord = characterRecords.find(c => c.name === charMeta.name);
          return {
            name: charMeta.name,
            position: charMeta.position,
            expression: charMeta.expression,
            action: charMeta.action,
            description: charRecord?.description || '',
            structured_prompt: charRecord?.structured_prompt || {}
          };
        });

        // Build comprehensive panel generation prompt
        const characterDescriptions = characterPrompts.map(cp => 
          `${cp.name} (${cp.position}, ${cp.expression}, ${cp.action})`
        ).join(', ');

        const textInstructions = [];
        if (panelData.dialogue_text) {
          textInstructions.push(`Add clean comic-style speech bubble containing: "${panelData.dialogue_text}"`);
        }
        if (panelData.narration_text) {
          textInstructions.push(`Add bottom narration box with text: "${panelData.narration_text}"`);
        }

        // Build highly detailed prompt for consistent panel generation
        const basePrompt = `Comic book panel illustration: ${panelData.scene_description}.`;
        const characterPrompt = characterPrompts.length > 0 
          ? ` Characters in scene: ${characterDescriptions}. Each character MUST match their exact appearance from reference.`
          : '';
        const envPrompt = ` Background environment: ${panelData.environment} setting.`;
        const cameraPrompt = ` Camera angle: ${panelData.camera_angle}.`;
        
        // Include text rendering instructions when text is present
        let textPrompt = '';
        if (panelData.dialogue_text) {
          textPrompt += ` Include speech bubble with clean, readable text: "${panelData.dialogue_text}". Use professional comic book lettering style.`;
        }
        if (panelData.narration_text) {
          textPrompt += ` Include caption box at bottom with clean, readable text: "${panelData.narration_text}". Use professional comic book caption style.`;
        }
        
        const stylePrompt = ` Art style: ${projectData.art_style}, ${projectData.tone} tone, ${projectData.genre} genre.`;
        const qualityPrompt = ` Professional comic book art, highly detailed, sharp lines, vibrant colors, consistent character designs, dynamic composition, cinematic lighting, clear and readable text, 4K quality.`;
        
        const fullPrompt = basePrompt + characterPrompt + envPrompt + cameraPrompt + textPrompt + stylePrompt + qualityPrompt;

        // Build structured prompt in Bria's required format
        // Merge character and environment structured_prompts from database for consistency
        const envStructured = envStructuredPrompt || {};
        
        const combinedStructuredPrompt = {
          short_description: `${panelData.scene_description}. ${projectData.art_style} style, ${projectData.tone} tone.`,
          objects: characterPrompts.map(cp => {
            // Merge character's database structured_prompt with panel-specific data
            const charStructured = cp.structured_prompt || {};
            const charObjectData = (charStructured as { objects?: unknown[] })?.objects?.[0] || {};
            
            return {
              name: cp.name,
              description: cp.description || 'character',
              position: cp.position.split('-')[1] || 'center',
              size: cp.position.includes('foreground') ? 'large' : 'medium',
              action: cp.action,
              expression: cp.expression,
              // Merge additional details from character's structured_prompt
              ...charObjectData
            };
          }),
          background_setting: `${panelData.environment}: ${envDescription}. ${panelData.camera_angle} view.`,
          // Use environment's lighting data if available
          lighting: envStructured.lighting || {
            type: projectData.tone === 'dark' ? 'dramatic' : projectData.tone === 'light' ? 'bright' : 'natural',
            direction: 'front',
            intensity: projectData.tone === 'dark' ? 'dim' : 'bright',
            mood: projectData.tone
          },
          // Use environment's aesthetics data if available
          aesthetics: envStructured.aesthetics || {
            style: projectData.art_style,
            color_scheme: projectData.tone === 'dark' ? 'muted and shadowy' : 'vibrant and colorful',
            mood: projectData.tone,
            composition: panelData.camera_angle
          },
          context: `Comic book panel for ${projectData.genre} genre. Professional comic illustration with ${projectData.art_style} art style.${panelData.dialogue_text ? ' Includes dialogue text.' : ''}${panelData.narration_text ? ' Includes narration caption.' : ''}`
        };

        const data = await retryWithBackoff(async () => {
          const response = await fetch('/api/generate-image', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              prompt: fullPrompt,
              structured_prompt: combinedStructuredPrompt, // Send as object
              width: 1024,
              height: 768,
              enableHDR: projectData.creation_progress?.enable_hdr || false
            })
          });

          if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`${response.status}: ${errorText}`);
          }

          return await response.json();
        });

        const imageUrl = data.url || `https://placehold.co/1024x768/2d2d2d/white?text=Panel+${panel.panel_number}`;
        const seed = data.seed || null;
        // Use returned structured_prompt from Bria which includes merged character and environment prompts
        const returnedStructuredPrompt = data.structured_prompt || combinedStructuredPrompt;

        const { error: updateError } = await supabase
          .from('panels')
          .update({
            image_url: imageUrl,
            seed: seed,
            prompt: {
              scene_description: panelData.scene_description,
              characters_present: panelData.characters_present,
              environment: panelData.environment,
              camera_angle: panelData.camera_angle,
              dialogue_text: panelData.dialogue_text || null,
              narration_text: panelData.narration_text || null,
              full_prompt: fullPrompt,
              structured_prompt: returnedStructuredPrompt,
              combined_prompt: combinedStructuredPrompt
            }
          })
          .eq('id', panel.id);
        
        if (i < total - 1) {
          await delay(2000);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        
        const { error: updateError } = await supabase
          .from('panels')
          .update({
            image_url: `https://placehold.co/1024x768/2d2d2d/white?text=Panel+${panel.panel_number}+Error`,
            seed: null,
            prompt: {
              scene_description: panelData.scene_description,
              characters_present: panelData.characters_present,
              environment: panelData.environment,
              camera_angle: panelData.camera_angle,
              dialogue_text: panelData.dialogue_text || null,
              narration_text: panelData.narration_text || null,
              error: `Generation failed: ${errorMessage}`
            }
          })
          .eq('id', panel.id);
      }
    }

    setGeneratedPanels(total);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar currentPath="/create" />
      
      <main className={`flex-1 transition-all duration-300 ${isMinimized ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <Header 
          title="Generating Comic" 
          subtitle={`Project: ${project?.title || 'Loading...'}`}
        />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-8 lg:pb-12 pt-8">
          <div className="max-w-4xl mx-auto">
            {currentStep !== 'error' ? (
              <div className="space-y-12">
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="relative w-56 h-56 mb-10">
                    <div className="absolute inset-0 rounded-full bg-accent-magenta/5 blur-2xl"></div>
                    <svg className="w-56 h-56 transform -rotate-90 relative z-10">
                      <circle
                        cx="112"
                        cy="112"
                        r="100"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        className="text-foreground/5"
                      />
                      <circle
                        cx="112"
                        cy="112"
                        r="100"
                        stroke="currentColor"
                        strokeWidth="12"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 100}`}
                        strokeDashoffset={`${2 * Math.PI * 100 * (1 - progress / 100)}`}
                        className="text-accent-magenta transition-all duration-700 ease-out drop-shadow-[0_0_8px_rgba(255,27,141,0.5)]"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      {currentStep === 'complete' ? (
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-20 h-20 rounded-full bg-accent-magenta/10 flex items-center justify-center">
                            <svg className="w-12 h-12 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <span className="text-xl font-black text-accent-magenta uppercase tracking-wide">COMPLETE</span>
                        </div>
                      ) : (
                        <span className="text-5xl font-black text-accent-magenta tracking-tighter">{Math.round(progress)}%</span>
                      )}
                    </div>
                  </div>

                  <h2 className="text-3xl font-black text-foreground mb-3 text-center max-w-2xl tracking-tight">
                    {currentStep === 'complete' ? 'Generation Complete!' : statusMessage}
                  </h2>
                  
                  {currentStep === 'generating-images' && totalPanels > 0 && (
                    <div className="mt-2 px-4 py-2 bg-accent-magenta/10 border-2 border-accent-magenta/20">
                      <p className="text-sm font-bold text-foreground/80">
                        Panel {generatedPanels + 1} of {totalPanels}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  {[
                    { id: 'analyzing', label: 'Extracting Characters & Environments', icon: '🔍', desc: 'AI analyzing story structure' },
                    { id: 'characters', label: 'Generating Character Images', icon: '👥', desc: 'Creating character visuals' },
                    { id: 'environments', label: 'Generating Environment Images', icon: '🏙️', desc: 'Building scene backgrounds' },
                    { id: 'panels', label: 'Building Panel Structure', icon: '📋', desc: 'Organizing comic layout' },
                    { id: 'generating-images', label: 'Generating Panel Images', icon: '🎨', desc: 'Compositing final panels' },
                    { id: 'complete', label: 'Complete', icon: '✅', desc: 'Ready to edit' }
                  ].map((step) => {
                    const stepOrder = ['analyzing', 'characters', 'environments', 'panels', 'generating-images', 'complete'];
                    const currentIndex = stepOrder.indexOf(currentStep);
                    const stepIndex = stepOrder.indexOf(step.id);
                    const isComplete = stepIndex < currentIndex;
                    const isCurrent = stepIndex === currentIndex;

                    return (
                      <div
                        key={step.id}
                        className={`relative flex items-start gap-5 p-5 border-2 transition-all duration-300 ${
                          isComplete
                            ? 'border-accent-magenta/30 bg-accent-magenta/5'
                            : isCurrent
                            ? 'border-accent-magenta bg-accent-magenta/10 shadow-[0_0_20px_rgba(255,27,141,0.15)]'
                            : 'border-foreground/10 bg-foreground/5 opacity-60'
                        }`}
                      >
                        <div className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-300 ${
                          isComplete || isCurrent ? 'bg-accent-magenta' : 'bg-transparent'
                        }`}></div>

                        <div className={`w-12 h-12 flex items-center justify-center font-black text-xl shrink-0 transition-all duration-300 ${
                          isComplete
                            ? 'bg-accent-magenta text-background shadow-lg shadow-accent-magenta/30'
                            : isCurrent
                            ? 'bg-accent-magenta text-background animate-pulse shadow-lg shadow-accent-magenta/40'
                            : 'bg-foreground/10 text-foreground/40'
                        }`}>
                          {isComplete ? '✓' : step.icon}
                        </div>
                        
                        <div className="flex-1 min-w-0 pt-1">
                          <p className={`font-black text-lg mb-1 transition-colors duration-300 ${
                            isComplete || isCurrent ? 'text-foreground' : 'text-foreground/40'
                          }`}>
                            {step.label}
                          </p>
                          <p className={`text-sm transition-colors duration-300 ${
                            isComplete || isCurrent ? 'text-foreground/60' : 'text-foreground/30'
                          }`}>
                            {step.desc}
                          </p>
                          {step.id === 'characters' && savedCharactersCount > 0 && (isComplete || isCurrent) && (
                            <div className="mt-2 inline-block px-3 py-1 bg-accent-magenta/20 border border-accent-magenta/30">
                              <p className="text-xs font-bold text-foreground">
                                {savedCharactersCount} character{savedCharactersCount !== 1 ? 's' : ''} generated
                              </p>
                            </div>
                          )}
                          {step.id === 'environments' && savedEnvironmentsCount > 0 && (isComplete || isCurrent) && (
                            <div className="mt-2 inline-block px-3 py-1 bg-accent-magenta/20 border border-accent-magenta/30">
                              <p className="text-xs font-bold text-foreground">
                                {savedEnvironmentsCount} environment{savedEnvironmentsCount !== 1 ? 's' : ''} created
                              </p>
                            </div>
                          )}
                          {step.id === 'panels' && savedPanelsCount > 0 && (isComplete || isCurrent) && (
                            <div className="mt-2 inline-block px-3 py-1 bg-accent-magenta/20 border border-accent-magenta/30">
                              <p className="text-xs font-bold text-foreground">
                                {savedPanelsCount} panel{savedPanelsCount !== 1 ? 's' : ''} created
                              </p>
                            </div>
                          )}
                        </div>
                        
                        {isCurrent && (
                          <div className="shrink-0 pt-3">
                            <div className="relative">
                              <div className="w-3 h-3 bg-accent-magenta rounded-full"></div>
                              <div className="absolute inset-0 w-3 h-3 bg-accent-magenta rounded-full animate-ping"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="p-6 bg-foreground/5 border-2 border-foreground/10">
                  <div className="flex items-center justify-center gap-3">
                    <svg className="w-5 h-5 text-foreground/40 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm text-foreground/70 font-medium">
                      {currentStep === 'complete'
                        ? 'Redirecting to editor...'
                        : 'This may take a few minutes. Please don\'t close this window.'}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="relative w-24 h-24 mx-auto mb-8">
                  <div className="absolute inset-0 bg-red-500/10 rounded-full blur-xl"></div>
                  <div className="relative w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center border-2 border-red-500/30">
                    <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                
                <h2 className="text-3xl font-black text-foreground mb-4 tracking-tight">Generation Failed</h2>
                <p className="text-foreground/60 mb-10 max-w-md mx-auto text-lg leading-relaxed">{error}</p>
                
                <div className="flex gap-4 justify-center flex-wrap">
                  <button
                    onClick={() => router.push(`/create/story?projectId=${projectId}`)}
                    className="px-8 py-4 border-2 border-foreground/20 text-foreground font-black hover:bg-foreground/5 hover:border-foreground/30 transition-all duration-200"
                  >
                    ← Back to Story
                  </button>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-8 py-4 bg-accent-magenta text-background font-black hover:bg-accent-magenta/90 transition-all duration-200 shadow-lg shadow-accent-magenta/20 hover:shadow-accent-magenta/30"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function GenerateProjectPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <GenerateProjectContent />
    </Suspense>
  );
}

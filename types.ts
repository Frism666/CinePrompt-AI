
export enum GenerationMode {
  FAST = 'FAST',
  RESEARCH = 'RESEARCH',
  DEEP_THINK = 'DEEP_THINK',
}

export interface VideoParameters {
  aspectRatio: string;
  resolution: string;
  cameraAngle: string;
  lighting: string;
  style: string;
  mood: string;
  fps: string;
}

export interface GeneratedResult {
  id: string;
  videoPrompt: string;
  imagePrompt: string;
  originalIdea: string;
  mode: GenerationMode;
  timestamp: number;
  sources?: Array<{
    uri: string;
    title: string;
  }>;
}

export interface OptionItem {
  value: string;
  label: string;
  description?: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface LibraryItem {
  title: string;
  description: string;
  category: string;
}

export type ViewMode = 'GENERATOR' | 'LIBRARY';

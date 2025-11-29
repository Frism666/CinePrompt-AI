
import { OptionItem, LibraryItem } from "./types";

export const ASPECT_RATIOS: OptionItem[] = [
  { value: "16:9", label: "16:9 Landscape", description: "Standard cinematic YouTube/TV" },
  { value: "9:16", label: "9:16 Portrait", description: "TikTok / Reels / Shorts" },
  { value: "1:1", label: "1:1 Square", description: "Instagram Feed" },
  { value: "2.35:1", label: "2.35:1 Anamorphic", description: "Wide Cinematic Movie" },
  { value: "4:3", label: "4:3 TV", description: "Classic TV / IMAX" },
  { value: "21:9", label: "21:9 Ultra Wide", description: "Gaming Monitor / Epic Cinema" }
];

export const RESOLUTIONS: OptionItem[] = [
  { value: "4k", label: "4K Ultra HD" },
  { value: "1080p", label: "1080p HD" },
  { value: "8k", label: "8K Detailed" },
];

export const CAMERA_ANGLES: OptionItem[] = [
  { value: "Wide Shot", label: "Wide Shot", description: "Establish the scene" },
  { value: "Close-up", label: "Close-up", description: "Focus on emotion/detail" },
  { value: "Drone View", label: "Drone View", description: "Aerial perspective" },
  { value: "Low Angle", label: "Low Angle", description: "Heroic/Dominant look" },
  { value: "High Angle", label: "High Angle", description: "Vulnerable/Diminished look" },
  { value: "FPV", label: "First Person View", description: "Immersive action" },
  { value: "Macro", label: "Macro", description: "Extreme detail" },
  { value: "Dutch Angle", label: "Dutch Angle", description: "Tilted/Disorienting" },
  { value: "Over-the-Shoulder", label: "Over-the-Shoulder", description: "Dialogue/Interaction" },
  { value: "Tracking Shot", label: "Tracking Shot", description: "Follows subject movement" },
  { value: "Bird's Eye View", label: "Bird's Eye View", description: "Directly top-down" },
  { value: "Worm's Eye View", label: "Worm's Eye View", description: "Ground level looking up" },
  { value: "Handheld", label: "Handheld", description: "Shaky, realistic documentary style" },
  { value: "Dolly Zoom", label: "Dolly Zoom", description: "Vertigo effect" },
  { value: "360 Degree", label: "360 Degree", description: "All-encompassing VR style" },
  { value: "Isometric", label: "Isometric", description: "Strategic/Sim game view" },
  { value: "GoPro", label: "GoPro/Fisheye", description: "Wide distorted action cam" },
  { value: "Crane Shot", label: "Crane Shot", description: "Sweeping vertical movement" }
];

export const LIGHTING_STYLES: OptionItem[] = [
  { value: "Cinematic", label: "Cinematic", description: "Professional studio lighting" },
  { value: "Natural", label: "Natural", description: "Sunlight / Window light" },
  { value: "Golden Hour", label: "Golden Hour", description: "Warm sunset glow" },
  { value: "Neon Noir", label: "Neon Noir", description: "Cyberpunk blue/pink" },
  { value: "Rembrandt", label: "Rembrandt", description: "Moody, contrasty portrait" },
  { value: "Volumetric", label: "Volumetric", description: "Foggy light rays" },
  { value: "Studio High Key", label: "Studio High Key", description: "Bright, shadowless, commercial" },
  { value: "Low Key", label: "Low Key", description: "Dark, dramatic, mysterious" },
  { value: "Bioluminescent", label: "Bioluminescent", description: "Glowing organic nature" },
  { value: "Moonlight", label: "Moonlight", description: "Cold blue night ambience" },
  { value: "Candlelight", label: "Candlelight", description: "Warm flickering glow" },
  { value: "Hard Light", label: "Hard Light", description: "Sharp, defined shadows" },
  { value: "Softbox", label: "Softbox", description: "Diffused, flattering light" },
  { value: "Rim Lighting", label: "Rim Lighting", description: "Halo effect on edges" },
  { value: "Silhouette", label: "Silhouette", description: "Dark subject against bright background" },
  { value: "Infrared", label: "Infrared", description: "Surreal heat-map colors" },
  { value: "Blacklight", label: "Blacklight", description: "UV glow effect" },
  { value: "Underwater", label: "Underwater", description: "Caustics and blue tint" }
];

export const ART_STYLES: OptionItem[] = [
  { value: "Photorealistic", label: "Photorealistic", description: "Indistinguishable from reality" },
  { value: "Anime", label: "Anime/Manga", description: "Japanese animation style" },
  { value: "3D Render", label: "3D Render", description: "Pixar/Disney or Unreal Engine" },
  { value: "Cyberpunk", label: "Cyberpunk", description: "High tech, low life" },
  { value: "Vintage Film", label: "Vintage Film", description: "Grainy 8mm/16mm/35mm" },
  { value: "Surrealism", label: "Surrealism", description: "Dreamlike and abstract" },
  { value: "Claymation", label: "Claymation", description: "Stop-motion clay style" },
  { value: "Low Poly", label: "Low Poly", description: "Retro PS1/N64 aesthetic" },
  { value: "Pixel Art", label: "Pixel Art", description: "8-bit or 16-bit retro game" },
  { value: "Watercolor", label: "Watercolor", description: "Soft, bleeding paint textures" },
  { value: "Oil Painting", label: "Oil Painting", description: "Textured brushstrokes" },
  { value: "Comic Book", label: "Comic Book", description: "Halftones and bold outlines" },
  { value: "Steampunk", label: "Steampunk", description: "Brass, gears, Victorian sci-fi" },
  { value: "Vaporwave", label: "Vaporwave", description: "Retro 80s glitch aesthetic" },
  { value: "Noir", label: "Film Noir", description: "Black & White high contrast" },
  { value: "Gothic", label: "Gothic", description: "Dark, medieval, ornate" },
  { value: "Papercraft", label: "Papercraft", description: "Folded paper textures" },
  { value: "VHS Glitch", label: "VHS Glitch", description: "Analog tape distortion" },
  { value: "Ukiyo-e", label: "Ukiyo-e", description: "Japanese woodblock print" },
  { value: "Graffiti", label: "Graffiti", description: "Urban street art style" },
  { value: "Lego", label: "Lego", description: "Built from plastic bricks" },
  { value: "Minimalist", label: "Minimalist", description: "Clean lines, solid colors" }
];

export const MOODS: OptionItem[] = [
  { value: "Epic", label: "Epic" },
  { value: "Melancholic", label: "Melancholic" },
  { value: "Joyful", label: "Joyful" },
  { value: "Tense", label: "Tense/Horror" },
  { value: "Peaceful", label: "Peaceful" },
  { value: "Mysterious", label: "Mysterious" },
  { value: "Nostalgic", label: "Nostalgic" },
  { value: "Romantic", label: "Romantic" },
  { value: "Whimsical", label: "Whimsical" },
  { value: "Psychedelic", label: "Psychedelic" },
  { value: "Eerie", label: "Eerie" },
  { value: "Chaotic", label: "Chaotic" },
  { value: "Lonely", label: "Lonely" },
  { value: "Inspirational", label: "Inspirational" },
  { value: "Dreamy", label: "Dreamy" },
  { value: "Gritty", label: "Gritty" },
  { value: "Futuristic", label: "Futuristic" },
  { value: "Apocalyptic", label: "Apocalyptic" },
  { value: "Energetic", label: "Energetic" },
  { value: "Luxurious", label: "Luxurious" }
];

export const LIBRARY_CATEGORIES = ["All", "ASMR", "Nature", "Cinematic", "Sci-Fi", "Abstract"];

export const PRESET_LIBRARY: LibraryItem[] = [
  // ASMR
  { title: "Cozy Rain on Window", category: "ASMR", description: "Close-up of heavy rain droplets sliding down a window pane at night, with warm indoor bokeh lighting in the background." },
  { title: "Calm Ocean Waves", category: "ASMR", description: "Low angle shot of gentle turquoise ocean waves lapping against a pristine white sand beach at sunrise." },
  { title: "Forest River Flow", category: "ASMR", description: "Crystal clear mountain river flowing over smooth stones, dappled sunlight filtering through green leaves, 4k ultra detailed water texture." },
  { title: "Soap Cutting", category: "ASMR", description: "Macro shot of a knife slicing through colorful cubes of soap, creating satisfying textures and falling pieces." },
  { title: "Crackling Fireplace", category: "ASMR", description: "Close-up of logs burning in a stone fireplace, sparks flying, warm orange glow, cozy winter atmosphere." },
  
  // Nature
  { title: "Mountain Time-Lapse", category: "Nature", description: "Epic time-lapse of clouds rolling over snow-capped mountain peaks during sunset, transitioning from golden hour to starry night." },
  { title: "Deep Jungle", category: "Nature", description: "Drone view flying through a dense tropical rainforest, passing waterfalls and exotic birds." },
  { title: "Desert Dunes", category: "Nature", description: "Wide cinematic shot of endless sand dunes in the Sahara, wind blowing sand across the ridges." },

  // Sci-Fi
  { title: "Cyberpunk City Walk", category: "Sci-Fi", description: "POV walking through a futuristic Tokyo street, neon signs reflecting in puddles, flying cars overhead, rain." },
  { title: "Space Station Interior", category: "Sci-Fi", description: "Sleek white sci-fi corridor in a space station, view of Earth from a large porthole window." },
  
  // Cinematic
  { title: "Noir Detective", category: "Cinematic", description: "Black and white film noir style, a detective in a trench coat smoking under a streetlamp in heavy fog." },
  { title: "Medieval Battle", category: "Cinematic", description: "Slow motion tracking shot of a knight charging into battle, mud flying, intense facial expression." },
];

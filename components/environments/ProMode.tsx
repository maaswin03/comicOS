"use client";

import Select from "@/components/ui/Select";

interface ProFormData {
  name: string;
  locationType: string;
  setting: string;
  era: string;
  scale: string;
  architectureStyle: string;
  materials: string;
  timeOfDay: string;
  weather: string;
  season: string;
  temperature: string;
  mood: string;
  ambiance: string;
  artStyle: string;
  colorPalette: string;
  lighting: string;
  lightDirection: string;
  lightIntensity: string;
  shadows: string;
  contrast: string;
  saturation: string;
  cameraAngle: string;
  cameraDistance: string;
  focalPoint: string;
  depth: string;
  perspective: string;
  foregroundElements: string;
  backgroundElements: string;
  environmentType: string;
  environmentalWear: string;
  narrativeState: string;
  activityLevel: string;
  geographicContext: string;
}

type ActiveTab = "setting" | "atmosphere" | "style" | "composition";

interface ProModeProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  proFormData: ProFormData;
  setProFormData: (data: ProFormData) => void;
}

export default function ProMode({
  activeTab,
  setActiveTab,
  proFormData,
  setProFormData,
}: ProModeProps) {
  return (
    <div className="space-y-4">
      {/* Tab Navigation - 4 Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-1.5 bg-foreground/5 border-2 border-foreground/10">
        <button
          onClick={() => setActiveTab("setting")}
          className={`group px-3 py-4 font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === "setting"
              ? "bg-accent-magenta text-background shadow-xl"
              : "bg-background text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          {activeTab === "setting" && (
            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/10 to-white/0 animate-shimmer"></div>
          )}
          <div className="relative flex flex-col items-center gap-2">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <span className="text-xs font-black uppercase tracking-wider">
              Setting
            </span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab("atmosphere")}
          className={`group px-3 py-4 font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === "atmosphere"
              ? "bg-accent-magenta text-background shadow-xl"
              : "bg-background text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          {activeTab === "atmosphere" && (
            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/10 to-white/0 animate-shimmer"></div>
          )}
          <div className="relative flex flex-col items-center gap-2">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
              />
            </svg>
            <span className="text-xs font-black uppercase tracking-wider">
              Atmosphere
            </span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab("style")}
          className={`group px-3 py-4 font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === "style"
              ? "bg-accent-magenta text-background shadow-xl"
              : "bg-background text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          {activeTab === "style" && (
            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/10 to-white/0 animate-shimmer"></div>
          )}
          <div className="relative flex flex-col items-center gap-2">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-xs font-black uppercase tracking-wider">
              Art Style
            </span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab("composition")}
          className={`group px-3 py-4 font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === "composition"
              ? "bg-accent-magenta text-background shadow-xl"
              : "bg-background text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          {activeTab === "composition" && (
            <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/10 to-white/0 animate-shimmer"></div>
          )}
          <div className="relative flex flex-col items-center gap-2">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
              />
            </svg>
            <span className="text-xs font-black uppercase tracking-wider">
              Composition
            </span>
          </div>
        </button>
      </div>

      {/* Tab Content Container */}
      <div className="bg-background border-2 border-foreground/10 min-h-[600px]">
        {/* SETTING TAB */}
        {activeTab === "setting" && (
          <div className="p-8 space-y-8 animate-fadeIn">
            {/* Location Identity */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Location Identity
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Basic location information
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Environment Name
                  </label>
                  <input
                    type="text"
                    value={proFormData.name}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, name: e.target.value })
                    }
                    placeholder="e.g., Neon City Alley, Ancient Temple, Space Station"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <Select
                  label="Location Type"
                  value={proFormData.locationType}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, locationType: value })
                  }
                  options={[
                    { value: "Indoor", label: "Indoor" },
                    { value: "Outdoor", label: "Outdoor" },
                    { value: "Urban", label: "Urban" },
                    { value: "Rural", label: "Rural" },
                    { value: "Natural", label: "Natural" },
                    { value: "Fantasy", label: "Fantasy" },
                    { value: "Sci-Fi", label: "Sci-Fi" },
                    { value: "Underground", label: "Underground" },
                    { value: "Aerial", label: "Aerial" },
                    { value: "Underwater", label: "Underwater" },
                  ]}
                  placeholder="Select type..."
                />
                <Select
                  label="Environment Type"
                  value={proFormData.environmentType}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, environmentType: value })
                  }
                  options={[
                    { value: "Residential", label: "Residential" },
                    { value: "Commercial", label: "Commercial" },
                    { value: "Industrial", label: "Industrial" },
                    { value: "Religious", label: "Religious" },
                    { value: "Military", label: "Military" },
                    { value: "Educational", label: "Educational" },
                    { value: "Entertainment", label: "Entertainment" },
                    { value: "Transportation", label: "Transportation" },
                    { value: "Natural Wilderness", label: "Natural Wilderness" },
                    { value: "Agricultural", label: "Agricultural" },
                    { value: "Mystical", label: "Mystical" },
                    { value: "Abandoned", label: "Abandoned" },
                  ]}
                  placeholder="Select environment..."
                />
                <Select
                  label="Era / Time Period"
                  value={proFormData.era}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, era: value })
                  }
                  options={[
                    { value: "Ancient", label: "Ancient" },
                    { value: "Medieval", label: "Medieval" },
                    { value: "Victorian", label: "Victorian" },
                    { value: "1920s", label: "1920s" },
                    { value: "1950s", label: "1950s" },
                    { value: "1980s", label: "1980s" },
                    { value: "Modern", label: "Modern" },
                    { value: "Near Future", label: "Near Future" },
                    { value: "Far Future", label: "Far Future" },
                    { value: "Post-Apocalyptic", label: "Post-Apocalyptic" },
                    { value: "Timeless", label: "Timeless" },
                  ]}
                  placeholder="Select era..."
                />
                <Select
                  label="Scale"
                  value={proFormData.scale}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, scale: value })
                  }
                  options={[
                    { value: "Intimate", label: "Intimate (small room)" },
                    { value: "Small", label: "Small (room/corner)" },
                    { value: "Medium", label: "Medium (building/street)" },
                    { value: "Large", label: "Large (district/area)" },
                    { value: "Vast", label: "Vast (city/landscape)" },
                    { value: "Epic", label: "Epic (panoramic view)" },
                  ]}
                  placeholder="Select scale..."
                />
                <Select
                  label="Environmental Wear / Condition"
                  value={proFormData.environmentalWear}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, environmentalWear: value })
                  }
                  options={[
                    { value: "Pristine", label: "Pristine (brand new)" },
                    { value: "Well-maintained", label: "Well-maintained" },
                    { value: "Lived-in", label: "Lived-in" },
                    { value: "Weathered", label: "Weathered" },
                    { value: "Worn", label: "Worn" },
                    { value: "Deteriorating", label: "Deteriorating" },
                    { value: "Dilapidated", label: "Dilapidated" },
                    { value: "Ruins", label: "Ruins" },
                    { value: "Overgrown", label: "Overgrown" },
                    { value: "Battle-scarred", label: "Battle-scarred" },
                  ]}
                  placeholder="Select condition..."
                />
                <Select
                  label="Narrative State"
                  value={proFormData.narrativeState}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, narrativeState: value })
                  }
                  options={[
                    { value: "Before the event", label: "Before the event" },
                    { value: "During conflict", label: "During conflict" },
                    { value: "Aftermath", label: "Aftermath" },
                    { value: "Everyday life", label: "Everyday life" },
                    { value: "Celebration", label: "Celebration" },
                    { value: "Disaster zone", label: "Disaster zone" },
                    { value: "Under construction", label: "Under construction" },
                    { value: "Frozen in time", label: "Frozen in time" },
                    { value: "Evolving", label: "Evolving" },
                  ]}
                  placeholder="Select state..."
                />
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Setting Description
                  </label>
                  <input
                    type="text"
                    value={proFormData.setting}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, setting: e.target.value })
                    }
                    placeholder="e.g., Abandoned warehouse, Busy marketplace, Quiet forest clearing"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Architecture & Materials */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Architecture & Materials
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Structural details and textures
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Architecture Style
                  </label>
                  <input
                    type="text"
                    value={proFormData.architectureStyle}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, architectureStyle: e.target.value })
                    }
                    placeholder="e.g., Gothic, Art Deco, Brutalist, Japanese"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Materials & Textures
                  </label>
                  <input
                    type="text"
                    value={proFormData.materials}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, materials: e.target.value })
                    }
                    placeholder="e.g., Brick, glass, concrete, wood, metal"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Environmental Context */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">3</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Environmental Context
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Activity and geographic setting
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Select
                  label="Environmental Activity Level"
                  value={proFormData.activityLevel}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, activityLevel: value })
                  }
                  options={[
                    { value: "Deserted", label: "Deserted (empty)" },
                    { value: "Quiet", label: "Quiet (minimal activity)" },
                    { value: "Calm", label: "Calm (peaceful)" },
                    { value: "Moderate", label: "Moderate (some activity)" },
                    { value: "Active", label: "Active (busy)" },
                    { value: "Bustling", label: "Bustling (crowded)" },
                    { value: "Chaotic", label: "Chaotic (overwhelming)" },
                    { value: "Frenzied", label: "Frenzied (hectic)" },
                  ]}
                  placeholder="Select activity..."
                />
                <Select
                  label="Geographic Context"
                  value={proFormData.geographicContext}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, geographicContext: value })
                  }
                  options={[
                    { value: "Coastal", label: "Coastal (near ocean)" },
                    { value: "Mountain", label: "Mountain (highlands)" },
                    { value: "Desert", label: "Desert (arid)" },
                    { value: "Forest", label: "Forest (wooded)" },
                    { value: "Plains", label: "Plains (flat lands)" },
                    { value: "Tundra", label: "Tundra (frozen)" },
                    { value: "Tropical", label: "Tropical (jungle)" },
                    { value: "Island", label: "Island (isolated)" },
                    { value: "Canyon", label: "Canyon (valley)" },
                    { value: "Swamp", label: "Swamp (wetlands)" },
                    { value: "Urban sprawl", label: "Urban sprawl" },
                    { value: "Isolated", label: "Isolated (remote)" },
                  ]}
                  placeholder="Select geography..."
                />
              </div>
            </div>
          </div>
        )}

        {/* ATMOSPHERE TAB */}
        {activeTab === "atmosphere" && (
          <div className="p-8 space-y-8 animate-fadeIn">
            {/* Time & Weather */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Time & Weather
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Environmental conditions
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <Select
                  label="Time of Day"
                  value={proFormData.timeOfDay}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, timeOfDay: value })
                  }
                  options={[
                    { value: "Dawn", label: "Dawn" },
                    { value: "Morning", label: "Morning" },
                    { value: "Noon", label: "Noon" },
                    { value: "Afternoon", label: "Afternoon" },
                    { value: "Golden Hour", label: "Golden Hour" },
                    { value: "Dusk", label: "Dusk" },
                    { value: "Night", label: "Night" },
                    { value: "Midnight", label: "Midnight" },
                  ]}
                  placeholder="Select time..."
                />
                <Select
                  label="Weather"
                  value={proFormData.weather}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, weather: value })
                  }
                  options={[
                    { value: "Clear", label: "Clear" },
                    { value: "Cloudy", label: "Cloudy" },
                    { value: "Overcast", label: "Overcast" },
                    { value: "Rainy", label: "Rainy" },
                    { value: "Stormy", label: "Stormy" },
                    { value: "Snowy", label: "Snowy" },
                    { value: "Foggy", label: "Foggy" },
                    { value: "Misty", label: "Misty" },
                    { value: "Windy", label: "Windy" },
                    { value: "Hazy", label: "Hazy" },
                  ]}
                  placeholder="Select weather..."
                />
                <Select
                  label="Season"
                  value={proFormData.season}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, season: value })
                  }
                  options={[
                    { value: "Spring", label: "Spring" },
                    { value: "Summer", label: "Summer" },
                    { value: "Autumn", label: "Autumn" },
                    { value: "Winter", label: "Winter" },
                  ]}
                  placeholder="Select season..."
                />
                <Select
                  label="Temperature Feel"
                  value={proFormData.temperature}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, temperature: value })
                  }
                  options={[
                    { value: "Freezing", label: "Freezing" },
                    { value: "Cold", label: "Cold" },
                    { value: "Cool", label: "Cool" },
                    { value: "Mild", label: "Mild" },
                    { value: "Warm", label: "Warm" },
                    { value: "Hot", label: "Hot" },
                    { value: "Scorching", label: "Scorching" },
                  ]}
                  placeholder="Select temperature..."
                />
              </div>
            </div>

            {/* Mood & Ambiance */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Mood & Ambiance
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Emotional atmosphere
                  </p>
                </div>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-3 tracking-wide">
                    Overall Mood
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {[
                      { value: "Peaceful", emoji: "🌿" },
                      { value: "Mysterious", emoji: "🌙" },
                      { value: "Tense", emoji: "⚡" },
                      { value: "Romantic", emoji: "💕" },
                      { value: "Ominous", emoji: "🌑" },
                      { value: "Energetic", emoji: "🔥" },
                      { value: "Melancholic", emoji: "🌧️" },
                      { value: "Whimsical", emoji: "✨" },
                      { value: "Epic", emoji: "🏔️" },
                      { value: "Cozy", emoji: "🏠" },
                    ].map((mood) => (
                      <button
                        key={mood.value}
                        type="button"
                        onClick={() =>
                          setProFormData({ ...proFormData, mood: mood.value })
                        }
                        className={`p-4 border-2 transition-all group ${
                          proFormData.mood === mood.value
                            ? "bg-accent-magenta/10 border-accent-magenta"
                            : "bg-foreground/5 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5"
                        }`}
                      >
                        <div className="text-center">
                          <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                            {mood.emoji}
                          </div>
                          <div className="text-xs font-bold text-foreground/80">
                            {mood.value}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Ambiance Details
                  </label>
                  <input
                    type="text"
                    value={proFormData.ambiance}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, ambiance: e.target.value })
                    }
                    placeholder="e.g., Bustling crowds, eerie silence, distant thunder"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STYLE TAB */}
        {activeTab === "style" && (
          <div className="p-8 space-y-8 animate-fadeIn">
            {/* Art Style */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Artistic Direction
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Visual style and colors
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Art Style
                  </label>
                  <input
                    type="text"
                    value={proFormData.artStyle}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, artStyle: e.target.value })
                    }
                    placeholder="e.g., Manga, realistic, painterly, cel-shaded"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Color Palette
                  </label>
                  <input
                    type="text"
                    value={proFormData.colorPalette}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, colorPalette: e.target.value })
                    }
                    placeholder="e.g., Warm earth tones, neon cyberpunk, muted pastels"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Lighting */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Lighting Setup
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Light sources and shadows
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <Select
                  label="Lighting Type"
                  value={proFormData.lighting}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, lighting: value })
                  }
                  options={[
                    { value: "Natural sunlight", label: "Natural sunlight" },
                    { value: "Moonlight", label: "Moonlight" },
                    { value: "Neon lights", label: "Neon lights" },
                    { value: "Candlelight", label: "Candlelight" },
                    { value: "Streetlights", label: "Streetlights" },
                    { value: "Firelight", label: "Firelight" },
                    { value: "Studio lighting", label: "Studio lighting" },
                    { value: "Ambient glow", label: "Ambient glow" },
                    { value: "Dramatic spotlight", label: "Dramatic spotlight" },
                    { value: "Rim lighting", label: "Rim lighting" },
                  ]}
                  placeholder="Select lighting..."
                />
                <Select
                  label="Light Direction"
                  value={proFormData.lightDirection}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, lightDirection: value })
                  }
                  options={[
                    { value: "Front", label: "Front" },
                    { value: "Side", label: "Side" },
                    { value: "Back", label: "Back (silhouette)" },
                    { value: "Top", label: "Top (overhead)" },
                    { value: "Bottom", label: "Bottom (uplight)" },
                    { value: "Diagonal", label: "Diagonal" },
                    { value: "Multiple sources", label: "Multiple sources" },
                  ]}
                  placeholder="Select direction..."
                />
                <Select
                  label="Light Intensity"
                  value={proFormData.lightIntensity}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, lightIntensity: value })
                  }
                  options={[
                    { value: "Dim", label: "Dim" },
                    { value: "Soft", label: "Soft" },
                    { value: "Medium", label: "Medium" },
                    { value: "Bright", label: "Bright" },
                    { value: "Harsh", label: "Harsh" },
                    { value: "Blinding", label: "Blinding" },
                  ]}
                  placeholder="Select intensity..."
                />
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Shadow Type
                  </label>
                  <input
                    type="text"
                    value={proFormData.shadows}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, shadows: e.target.value })
                    }
                    placeholder="e.g., Soft shadows, hard shadows, volumetric"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <Select
                  label="Contrast"
                  value={proFormData.contrast}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, contrast: value })
                  }
                  options={[
                    { value: "Low", label: "Low (flat)" },
                    { value: "Medium", label: "Medium" },
                    { value: "High", label: "High (dramatic)" },
                    { value: "Extreme", label: "Extreme" },
                  ]}
                  placeholder="Select contrast..."
                />
                <Select
                  label="Saturation"
                  value={proFormData.saturation}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, saturation: value })
                  }
                  options={[
                    { value: "Desaturated", label: "Desaturated" },
                    { value: "Muted", label: "Muted" },
                    { value: "Normal", label: "Normal" },
                    { value: "Vibrant", label: "Vibrant" },
                    { value: "Hyper-saturated", label: "Hyper-saturated" },
                  ]}
                  placeholder="Select saturation..."
                />
              </div>
            </div>
          </div>
        )}

        {/* COMPOSITION TAB */}
        {activeTab === "composition" && (
          <div className="p-8 space-y-8 animate-fadeIn">
            {/* Camera Settings */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Camera Settings
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Framing and perspective
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <Select
                  label="Camera Angle"
                  value={proFormData.cameraAngle}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, cameraAngle: value })
                  }
                  options={[
                    { value: "Eye level", label: "Eye level" },
                    { value: "Low angle", label: "Low angle (worm's eye)" },
                    { value: "High angle", label: "High angle (bird's eye)" },
                    { value: "Dutch angle", label: "Dutch angle (tilted)" },
                    { value: "Overhead", label: "Overhead" },
                    { value: "Ground level", label: "Ground level" },
                  ]}
                  placeholder="Select angle..."
                />
                <Select
                  label="Camera Distance"
                  value={proFormData.cameraDistance}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, cameraDistance: value })
                  }
                  options={[
                    { value: "Extreme close-up", label: "Extreme close-up" },
                    { value: "Close-up", label: "Close-up" },
                    { value: "Medium", label: "Medium shot" },
                    { value: "Wide", label: "Wide shot" },
                    { value: "Extreme wide", label: "Extreme wide" },
                    { value: "Establishing", label: "Establishing shot" },
                  ]}
                  placeholder="Select distance..."
                />
                <Select
                  label="Perspective"
                  value={proFormData.perspective}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, perspective: value })
                  }
                  options={[
                    { value: "One-point", label: "One-point perspective" },
                    { value: "Two-point", label: "Two-point perspective" },
                    { value: "Three-point", label: "Three-point perspective" },
                    { value: "Fish-eye", label: "Fish-eye" },
                    { value: "Flat", label: "Flat/2D" },
                    { value: "Isometric", label: "Isometric" },
                  ]}
                  placeholder="Select perspective..."
                />
              </div>
            </div>

            {/* Scene Elements */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Scene Elements
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Foreground and background details
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Focal Point
                  </label>
                  <input
                    type="text"
                    value={proFormData.focalPoint}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, focalPoint: e.target.value })
                    }
                    placeholder="e.g., Center building, left corner, horizon"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <Select
                  label="Depth of Field"
                  value={proFormData.depth}
                  onChange={(value) =>
                    setProFormData({ ...proFormData, depth: value })
                  }
                  options={[
                    { value: "Shallow", label: "Shallow (bokeh background)" },
                    { value: "Medium", label: "Medium" },
                    { value: "Deep", label: "Deep (all in focus)" },
                    { value: "Tilt-shift", label: "Tilt-shift" },
                  ]}
                  placeholder="Select depth..."
                />
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Foreground Elements
                  </label>
                  <input
                    type="text"
                    value={proFormData.foregroundElements}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, foregroundElements: e.target.value })
                    }
                    placeholder="e.g., Leaves, railings, silhouettes, debris"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Background Elements
                  </label>
                  <input
                    type="text"
                    value={proFormData.backgroundElements}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, backgroundElements: e.target.value })
                    }
                    placeholder="e.g., Mountains, skyline, clouds, stars"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

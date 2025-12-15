"use client";

import { ActiveTab, ProFormData } from "./types";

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
          onClick={() => setActiveTab("appearance")}
          className={`group px-3 py-4 font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === "appearance"
              ? "bg-accent-magenta text-background shadow-xl"
              : "bg-background text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          {activeTab === "appearance" && (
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span className="text-xs font-black uppercase tracking-wider">
              Appearance
            </span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab("clothing")}
          className={`group px-3 py-4 font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === "clothing"
              ? "bg-accent-magenta text-background shadow-xl"
              : "bg-background text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          {activeTab === "clothing" && (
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
                d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
              />
            </svg>
            <span className="text-xs font-black uppercase tracking-wider">
              Clothing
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
          onClick={() => setActiveTab("pose")}
          className={`group px-3 py-4 font-bold transition-all duration-300 relative overflow-hidden ${
            activeTab === "pose"
              ? "bg-accent-magenta text-background shadow-xl"
              : "bg-background text-foreground/60 hover:text-foreground hover:bg-foreground/5"
          }`}
        >
          {activeTab === "pose" && (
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
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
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
        {/* APPEARANCE TAB */}
        {activeTab === "appearance" && (
          <div className="p-8 space-y-8 animate-fadeIn">
            {/* Identity Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Character Identity
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Basic information and demographics
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Visual Base / Species Anchor
                  </label>
                  <input
                    type="text"
                    value={proFormData.speciesAnchor}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, speciesAnchor: e.target.value })
                    }
                    placeholder="e.g., Red Fox, Tabby Cat, German Shepherd, Barn Owl, White Tiger"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                  <p className="text-xs text-foreground/50 mt-1">
                    Define the core visual species or base for your character
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Character Name
                  </label>
                  <input
                    type="text"
                    value={proFormData.name}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, name: e.target.value })
                    }
                    placeholder="e.g., Sarah Chen"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Character Type
                  </label>
                  <select
                    value={proFormData.characterType}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, characterType: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground focus:border-accent-magenta focus:outline-none transition-colors cursor-pointer"
                  >
                    <option value="Human">Human</option>
                    <option value="Animal">Animal</option>
                    <option value="Anthropomorphic">Anthropomorphic</option>
                    <option value="Creature">Creature</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Age
                  </label>
                  <input
                    type="text"
                    value={proFormData.age}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, age: e.target.value })
                    }
                    placeholder="e.g., 28"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Gender
                  </label>
                  <input
                    type="text"
                    value={proFormData.gender}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        gender: e.target.value,
                      })
                    }
                    placeholder="e.g., Female"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Personality Trait
                  </label>
                  <input
                    type="text"
                    value={proFormData.personalityTrait}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        personalityTrait: e.target.value,
                      })
                    }
                    placeholder="e.g., Confident, shy, adventurous, mysterious"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Physical Features Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Physical Features
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Detailed appearance characteristics
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Body Type
                  </label>
                  <input
                    type="text"
                    value={proFormData.bodyType}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        bodyType: e.target.value,
                      })
                    }
                    placeholder="e.g., Athletic, Curvy"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Height
                  </label>
                  <input
                    type="text"
                    value={proFormData.height}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        height: e.target.value,
                      })
                    }
                    placeholder="e.g., 5'6&quot;"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Skin Tone
                  </label>
                  <input
                    type="text"
                    value={proFormData.skinTone}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        skinTone: e.target.value,
                      })
                    }
                    placeholder="e.g., Tan, Fair"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Facial Features Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">3</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Facial Features
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Eyes, hair, and distinctive features
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Hair Style
                  </label>
                  <input
                    type="text"
                    value={proFormData.hairStyle}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        hairStyle: e.target.value,
                      })
                    }
                    placeholder="e.g., Long, wavy"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Hair Color
                  </label>
                  <input
                    type="text"
                    value={proFormData.hairColor}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        hairColor: e.target.value,
                      })
                    }
                    placeholder="e.g., Dark brown"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Eye Color
                  </label>
                  <input
                    type="text"
                    value={proFormData.eyeColor}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        eyeColor: e.target.value,
                      })
                    }
                    placeholder="e.g., Hazel"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Distinctive Features
                  </label>
                  <input
                    type="text"
                    value={proFormData.distinctiveFeatures}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        distinctiveFeatures: e.target.value,
                      })
                    }
                    placeholder="e.g., Freckles, scar above left eyebrow"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CLOTHING TAB */}
        {activeTab === "clothing" && (
          <div className="p-8 space-y-8 animate-fadeIn">
            {/* Outfit Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Main Outfit
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Core clothing items
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Top/Shirt
                  </label>
                  <input
                    type="text"
                    value={proFormData.topShirt}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        topShirt: e.target.value,
                      })
                    }
                    placeholder="e.g., White fitted t-shirt"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Bottom/Pants
                  </label>
                  <input
                    type="text"
                    value={proFormData.bottomPants}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        bottomPants: e.target.value,
                      })
                    }
                    placeholder="e.g., Blue jeans"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Outerwear
                  </label>
                  <input
                    type="text"
                    value={proFormData.outerwear}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        outerwear: e.target.value,
                      })
                    }
                    placeholder="e.g., Leather jacket"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Footwear
                  </label>
                  <input
                    type="text"
                    value={proFormData.footwear}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        footwear: e.target.value,
                      })
                    }
                    placeholder="e.g., Sneakers"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Accessories Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Accessories & Details
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Additional items and embellishments
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Accessories
                  </label>
                  <input
                    type="text"
                    value={proFormData.accessories}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        accessories: e.target.value,
                      })
                    }
                    placeholder="e.g., Silver watch, backpack"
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
                      setProFormData({
                        ...proFormData,
                        colorPalette: e.target.value,
                      })
                    }
                    placeholder="e.g., Earth tones, black accents"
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
            {/* Art Style Section */}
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
                    Visual style and rendering approach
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
                      setProFormData({
                        ...proFormData,
                        artStyle: e.target.value,
                      })
                    }
                    placeholder="e.g., Comic book, realistic"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Line Weight
                  </label>
                  <input
                    type="text"
                    value={proFormData.lineWeight}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        lineWeight: e.target.value,
                      })
                    }
                    placeholder="e.g., Bold, thin"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Visual Mood Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Visual Atmosphere
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Lighting and mood settings
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Lighting
                  </label>
                  <input
                    type="text"
                    value={proFormData.lighting}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        lighting: e.target.value,
                      })
                    }
                    placeholder="e.g., Dramatic side lighting"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Mood
                  </label>
                  <input
                    type="text"
                    value={proFormData.mood}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, mood: e.target.value })
                    }
                    placeholder="e.g., Mysterious, upbeat"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* POSE TAB */}
        {activeTab === "pose" && (
          <div className="p-8 space-y-8 animate-fadeIn">
            {/* Pose & Action Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">1</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Character Pose
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Body position and stance
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Pose Description
                  </label>
                  <input
                    type="text"
                    value={proFormData.pose}
                    onChange={(e) =>
                      setProFormData({ ...proFormData, pose: e.target.value })
                    }
                    placeholder="e.g., Standing confidently with arms crossed"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Camera & Framing Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">2</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Camera Composition
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Frame and perspective settings
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Camera Angle
                  </label>
                  <input
                    type="text"
                    value={proFormData.cameraAngle}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        cameraAngle: e.target.value,
                      })
                    }
                    placeholder="e.g., Eye level, low angle"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Camera Distance
                  </label>
                  <input
                    type="text"
                    value={proFormData.cameraDistance}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        cameraDistance: e.target.value,
                      })
                    }
                    placeholder="e.g., Close, medium, far"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Shot Type
                  </label>
                  <input
                    type="text"
                    value={proFormData.shotType}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        shotType: e.target.value,
                      })
                    }
                    placeholder="e.g., Full body, close-up"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Expression & Background Section */}
            <div>
              <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-foreground/10">
                <div className="w-10 h-10 bg-accent-magenta flex items-center justify-center">
                  <span className="text-background font-black text-lg">3</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-foreground">
                    Expression & Environment
                  </h4>
                  <p className="text-xs text-foreground/60 mt-0.5">
                    Emotion and setting details
                  </p>
                </div>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-2 tracking-wide">
                    Background/Setting
                  </label>
                  <input
                    type="text"
                    value={proFormData.background}
                    onChange={(e) =>
                      setProFormData({
                        ...proFormData,
                        background: e.target.value,
                      })
                    }
                    placeholder="e.g., Urban street, plain studio"
                    className="w-full px-4 py-3 bg-background border-2 border-foreground/20 text-foreground placeholder:text-foreground/40 focus:border-accent-magenta focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-foreground/80 uppercase mb-3 tracking-wide">
                    Facial Expression
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setProFormData({
                          ...proFormData,
                          expression: "Happy",
                        })
                      }
                      className={`p-4 border-2 transition-all group ${
                        proFormData.expression === "Happy"
                          ? "bg-accent-magenta/10 border-accent-magenta"
                          : "bg-foreground/5 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                          😊
                        </div>
                        <div className="text-xs font-bold text-foreground/80">
                          Happy
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProFormData({ ...proFormData, expression: "Sad" })
                      }
                      className={`p-4 border-2 transition-all group ${
                        proFormData.expression === "Sad"
                          ? "bg-accent-magenta/10 border-accent-magenta"
                          : "bg-foreground/5 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                          😢
                        </div>
                        <div className="text-xs font-bold text-foreground/80">
                          Sad
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProFormData({
                          ...proFormData,
                          expression: "Angry",
                        })
                      }
                      className={`p-4 border-2 transition-all group ${
                        proFormData.expression === "Angry"
                          ? "bg-accent-magenta/10 border-accent-magenta"
                          : "bg-foreground/5 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                          😠
                        </div>
                        <div className="text-xs font-bold text-foreground/80">
                          Angry
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProFormData({
                          ...proFormData,
                          expression: "Surprised",
                        })
                      }
                      className={`p-4 border-2 transition-all group ${
                        proFormData.expression === "Surprised"
                          ? "bg-accent-magenta/10 border-accent-magenta"
                          : "bg-foreground/5 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                          😲
                        </div>
                        <div className="text-xs font-bold text-foreground/80">
                          Surprised
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setProFormData({
                          ...proFormData,
                          expression: "Neutral",
                        })
                      }
                      className={`p-4 border-2 transition-all group ${
                        proFormData.expression === "Neutral"
                          ? "bg-accent-magenta/10 border-accent-magenta"
                          : "bg-foreground/5 border-foreground/10 hover:border-accent-magenta hover:bg-accent-magenta/5"
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                          😐
                        </div>
                        <div className="text-xs font-bold text-foreground/80">
                          Neutral
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

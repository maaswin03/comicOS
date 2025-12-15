# **comicOS – JSON-Native Comic Creation with Bria FIBO**

comicOS is an **AI-powered comic creation platform** built to demonstrate how **Bria FIBO’s JSON-native controllability** can be used in **real production comic workflows**.

Instead of fragile prompt engineering, comicOS uses **structured JSON schemas** to generate **consistent characters, environments, and panels across multi-panel comics**.

---

## 🎯 Why comicOS

AI comic generators often fail at:

* keeping characters consistent
* maintaining environments across panels
* regenerating scenes without visual drift

comicOS solves this by treating **JSON as the source of truth**, not prompts.

---

## 🚀 Core Features

### 🧠 AI Mode

* Paste a story
* System automatically:

  * extracts characters
  * creates environments
  * structures panels
* Panels are generated with **consistency applied by default**

### 🎛️ Manual Mode

Creators can refine results using:

* **Easy Mode** – natural language updates mapped to JSON
* **Pro Mode** – explicit controls (camera, lighting, mood, palette)
* **JSON Editor** – direct editing of structured schemas

### 🔒 Consistency Engine

* Characters and environments stored as **JSON identity references**
* Identity remains fixed across panels
* Panels can be regenerated without visual drift

### 🌈 HDR-Ready Pipeline

* HDR-style rendering toggle
* Wide-gamut color intent (Rec.2020) in schemas
* Designed to support future **16-bit outputs** when available

---

## 🛠️ Setup Instructions

### Prerequisites

* Node.js 18+
* npm or pnpm
* Bria FIBO API access

### Clone & Install

```bash
git clone https://github.com/maaswin03/comicos.git
cd comicOS
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
BRIA_API_KEY=your_fibo_api_key
BRIA_BASE_URL=https://engine.prod.bria-api.com/v2

NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

GROQ_API_KEY=your_groq_api_key
NEXT_PUBLIC_GROQ_API_KEY=your_groq_api_key

```

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔌 Bria FIBO API Integration

comicOS uses the Bria FIBO API for AI image generation with structured prompts.

### Example: Generate a Character

```ts
const response = await fetch("/api/generate-image", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prompt: "A golden-brown eagle with amber eyes, detailed feathers, cinematic realism style",
    enableHDR: true,  // Optional: Enable 16-bit HDR output
    structured_prompt: {
      short_description: "Aero the Eagle",
      objects: [
        {
          name: "eagle",
          attributes: {
            species: "eagle",
            feather_color: "golden-brown",
            eye_color: "amber",
            size: "large"
          }
        }
      ],
      aesthetics: {
        art_style: "cinematic realism",
        detail_level: "high"
      }
    }
  })
});

const data = await response.json();
console.log(data.url);  // Image URL
console.log(data.structured_prompt);  // Returned structured data
console.log(data.is_hdr);  // HDR status
console.log(data.seed);  // Seed for reproducibility
```

**Response:**
```json
{
  "url": "https://storage.url/image.png",
  "seed": 1234567890,
  "structured_prompt": { /* ... */ },
  "is_hdr": true,
  "color_depth": "16-bit"
}
```

---

### Example: Generate a Panel

```ts
const response = await fetch("/api/generate-image", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prompt: "Hero standing on rooftop at sunset, dramatic lighting, wide shot",
    type: "panel",
    enableHDR: false,
    dialogues: [
      { character: "Hero", text: "The city needs me." }
    ],
    narration: "As the sun set over the city...",
    structured_prompt: {
      short_description: "Heroic rooftop scene at sunset",
      objects: [
        {
          name: "hero",
          attributes: {
            pose: "standing",
            position: "rooftop"
          }
        }
      ],
      background_setting: {
        location: "city rooftop",
        time_of_day: "sunset",
        weather: "clear"
      },
      lighting: {
        type: "dramatic",
        direction: "backlit",
        intensity: "high"
      },
      aesthetics: {
        camera_angle: "low",
        shot_type: "wide",
        mood: "epic"
      }
    }
  })
});
```

---

### Example: Consistency Generation

For maintaining character/environment consistency across panels:

```ts
const response = await fetch("/api/consistency-generate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prompt: "The eagle diving through clouds",
    reference_id: "character-uuid-here",
    reference_type: "character",  // or "environment", "style"
    reference_metadata: {
      face_encoding: "...",  // Character face features
      // or scene_features for environments
      // or style_features + color_palette for style consistency
    }
  })
});

const data = await response.json();
console.log(data.url);  // Consistent character image
```

---

### Example: Prompt Enhancement

Use Groq AI to enhance and structure prompts:

```ts
const response = await fetch("/api/enhance-prompt", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    description: "superhero flying fast",
    type: "panel",
    existingStructuredPrompt: {
      short_description: "Hero character",
      // ... existing prompt data
    }
  })
});

const data = await response.json();
console.log(data.enhancedPrompt);  // Detailed prompt
console.log(data.updatedFields);  // Only changed fields
```

**Response:**
```json
{
  "enhancedPrompt": "A superhero soaring through the sky at high speed...",
  "updatedFields": {
    "objects": [
      { "name": "superhero", "attributes": { "action": "flying", "speed": "fast" } }
    ]
  }
}
```

---

## 🖼️ Example Outputs

### Character Consistency

* Same character reused across multiple panels
* Pose and camera change per panel
* Face, colors, and style remain stable
* Stored as structured JSON references

### Environment Reuse

* Single environment blueprint saved
* Reused across scenes with different lighting/time of day
* Consistent location and composition

### Panel Regeneration

* Regenerate panels without identity loss
* Deterministic results using structured data + seed
* HDR toggle maintains quality upgrades

### API Response Structure

**Successful Generation:**
```json
{
  "request_id": "req_abc123",
  "status": "COMPLETED",
  "url": "https://storage.url/image.png",
  "seed": 1234567890,
  "structured_prompt": {
    "short_description": "...",
    "objects": [...],
    "background_setting": {...},
    "lighting": {...},
    "aesthetics": {...}
  },
  "is_hdr": true,
  "color_depth": "16-bit"
}
```

**Error Response:**
```json
{
  "error": "Failed to generate image",
  "details": "..."
}
```

---

## 🧠 Why Bria FIBO

comicOS is designed specifically for **FIBO’s JSON-native generation**:

* Professional visual parameters
* Deterministic control
* Disentangled identity vs variation

FIBO is treated as a **rendering engine**, not a prompt guessing tool.

---
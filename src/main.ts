type StatusVariant = "default" | "error" | "success";

interface StyleDetails {
  label: string;
  emoji: string;
  description: string;
  theme: string;
  loadingMessages: string[];
  prompt: string;
}

interface GeneratedImage {
  mimeType: string;
  data: string;
}

interface InlineDataPart {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

interface ContentPart {
  inlineData?: InlineDataPart["inlineData"];
}

interface ContentCandidate {
  content?: {
    parts?: ContentPart[];
  };
}

interface GenerateContentResponse {
  candidates?: ContentCandidate[];
  promptFeedback?: {
    blockReason?: string;
  };
  error?: {
    message?: string;
  };
}

interface RemixOption {
  id: string;
  label: string;
  description: string;
  promptAddition: string;
  icon: string;
  temperature?: number;
  topP?: number;
}

interface GenerationConfigOverrides {
  temperature?: number;
  topP?: number;
}

const MODEL_NAME = "gemini-3.1-flash-image-preview";
const GENERATE_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_GENERATION_CONFIG: Required<GenerationConfigOverrides> = {
  temperature: 0.95,
  topP: 0.9,
};

const remixOptions: RemixOption[] = [
  {
    id: "dramatic-lighting",
    label: "Dramatic lighting",
    description: "Amplify shadows and highlights for extra stage presence.",
    icon: "💡",
    promptAddition:
      "Add dramatic studio lighting with crisp key lights, luminous rim lighting, and cinematic shadow falloff while keeping the subject flattering.",
  },
  {
    id: "outdoor-backdrop",
    label: "Take it outside",
    description: "Blend in golden-hour scenery and airy ambience.",
    icon: "🌅",
    promptAddition:
      "Place the portrait outdoors at golden hour with soft natural sunlight, gentle breeze movement, and a softly blurred scenic backdrop.",
  },
  {
    id: "color-pop",
    label: "Color pop",
    description: "Push bold creative grading and polished retouching.",
    icon: "🎨",
    promptAddition:
      "Embrace vibrant color grading, tasteful retouching, and artistic finishing touches for an expressive, gallery-worthy look while preserving realism.",
    temperature: 1.05,
    topP: 0.95,
  },
];

const styleDetails: Record<string, StyleDetails> = {
  professional: {
    label: "Professional Studio",
    emoji: "📸",
    description: "Polished corporate portrait with natural warmth.",
    theme: "professional",
    loadingMessages: [
      "📸 Dialing in the studio lights…",
      "🧴 Smoothing every detail for a confident look…",
      "💼 Preparing a boardroom-ready finish…",
    ],
    prompt:
      "You are an experienced portrait retoucher. Create a clean, executive headshot of the provided person suitable for professional profiles. Maintain their identity, natural skin texture, and realistic clothing. Use soft studio lighting, a neutral blurred background, and a crisp professional finish. Do not add any text, logos, or decorative overlays.",
  },
  cinematic: {
    label: "Cinematic Spotlight",
    emoji: "🎬",
    description: "Dramatic movie lighting with rich depth.",
    theme: "cinematic",
    loadingMessages: [
      "🎬 Framing the hero shot…",
      "💡 Setting the key light for cinematic drama…",
      "🎞️ Balancing lens flare and contrast…",
    ],
    prompt:
      "Reimagine the provided person as if captured on a cinematic movie set. Keep their likeness while adding dramatic lighting, shallow depth of field, and a refined wardrobe. Use moody backlighting, subtle film grain, and a dark gradient background. Do not add any text, logos, or on-screen graphics.",
  },
  editorial: {
    label: "Editorial Magazine",
    emoji: "📰",
    description: "Glossy magazine polish with bold posing.",
    theme: "editorial",
    loadingMessages: [
      "📰 Rolling out the editorial backdrop…",
      "💄 Perfecting the cover-ready glow…",
      "📎 Curating the magazine color grading…",
    ],
    prompt:
      "Create a high-end magazine editorial portrait of the uploaded person. Preserve their identity while enhancing styling with modern fashion details, crisp lighting, and a minimalist studio backdrop. Emphasize confident posing and art direction. Do not add any text, headlines, or cover callouts.",
  },
  artdeco: {
    label: "Art Deco Glam",
    emoji: "💎",
    description: "1920s-inspired glamour with geometric shine.",
    theme: "artdeco",
    loadingMessages: [
      "💎 Polishing the gilded accents…",
      "🪞 Arranging the deco mirrors…",
      "🎺 Cueing up the jazz-age ambience…",
    ],
    prompt:
      "Render the provided person with 1920s Art Deco glamour. Keep their facial features accurate while adding elegant hair styling, luxe attire, and geometric gold accents. Use warm studio lighting, a stylized backdrop, and subtle film grain. Do not add any text, typography, or signage.",
  },
  lifestyle: {
    label: "Outdoor Lifestyle",
    emoji: "🌿",
    description: "Golden-hour greenery with relaxed confidence.",
    theme: "lifestyle",
    loadingMessages: [
      "🌿 Scouting the perfect outdoor light…",
      "🌤️ Balancing the sun and fill light…",
      "📷 Capturing that effortless smile…",
    ],
    prompt:
      "Produce a natural outdoor lifestyle headshot of the provided person. Maintain their likeness and natural complexion while placing them in softly blurred greenery or city park scenery at golden hour. Keep wardrobe casual-professional and lighting bright yet flattering. Do not add any text, logos, or signage.",
  },
  fantasy: {
    label: "Fantasy Royalty",
    emoji: "🪄",
    description: "Regal portrait with luminous magic accents.",
    theme: "fantasy",
    loadingMessages: [
      "🪄 Summoning the royal glow…",
      "👑 Adjusting the crown and cape…",
      "🌌 Painting the enchanted backdrop…",
    ],
    prompt:
      "Transform the uploaded person into a majestic fantasy royal portrait. Preserve their identity while adding ornate wardrobe, soft magical lighting, and a cinematic, misty backdrop. Keep the finish elegant and painterly. Do not add any text, sigils, or runes.",
  },
  "80s": {
    label: "Retro 80s Neon",
    emoji: "🎶",
    description: "Big hair, neon lasers, and synthwave glow galore.",
    theme: "neon",
    loadingMessages: [
      "🎶 Booting up the synthwave time machine…",
      "🕺 Cranking the neon fog machines…",
      "📼 Rewinding your VHS glam montage…",
    ],
    prompt:
      "Create a vibrant 1980s-inspired studio portrait of the uploaded person. Keep their facial structure and expression recognizable. Style the scene with neon gradients, laser beams, and glam lighting straight from an 80s mall studio session. Embrace bold colors, soft airbrushed finishes, and playful accessories that match the decade. Do not add any text, logos, or retro typography.",
  },
  vacation: {
    label: "Vacation Vibes",
    emoji: "🌴",
    description: "Sun-drenched postcards with tropical color pops.",
    theme: "vacation",
    loadingMessages: [
      "🌴 Reserving your poolside cabana…",
      "🍹 Blending a pixel-perfect piña colada…",
      "🌊 Timing the golden-hour ocean sparkle…",
    ],
    prompt:
      "Turn the person in the reference image into a joyful vacation postcard portrait. Keep them instantly recognizable. Surround them with tropical sunlight, turquoise water, and lush greenery. Add playful wardrobe touches like breezy resort wear, sunglasses, or bright accessories. Capture relaxed happiness and saturated holiday colors. Do not add any text, postcards, or travel logos.",
  },
  "1800s": {
    label: "1800s Portrait",
    emoji: "🕰️",
    description: "Oil-painted charm with museum frame energy.",
    theme: "vintage",
    loadingMessages: [
      "🕰️ Mixing archival pigments…",
      "🖼️ Adjusting the velvet drapery backdrop…",
      "🪶 Signing your portrait with a quill flourish…",
    ],
    prompt:
      "Reimagine the provided person as an 1800s oil painting. Preserve their unique facial features and expression. Use painterly brush strokes, rich warm lighting, and a dramatic museum-style backdrop. Dress them in period-appropriate attire with ornate detailing, and finish the portrait with subtle canvas texture and vignette lighting. Do not add any signatures, plaques, or text.",
  },
  cyberpunk: {
    label: "Cyberpunk Glow",
    emoji: "🌌",
    description: "Holographic grit with neon city highlights.",
    theme: "cyber",
    loadingMessages: [
      "🌌 Routing signal through neon skylines…",
      "🤖 Calibrating visor reflections…",
      "💾 Uploading futuristic glam shaders…",
    ],
    prompt:
      "Render the uploaded person as a cinematic cyberpunk hero. Maintain their identity while giving them futuristic styling. Bathe the portrait in holographic lighting, neon reflections, and rainy city ambience. Incorporate high-tech wardrobe or accessories and dramatic contrast, as if captured in a neon-lit alleyway. Do not add any text, HUD elements, or holographic captions.",
  },
};

let form: HTMLFormElement | null = null;
let photoInput: HTMLInputElement | null = null;
let apiKeyInput: HTMLInputElement | null = null;
let styleSelect: HTMLSelectElement | null = null;
let statusEl: HTMLDivElement | null = null;
let previewContainer: HTMLDivElement | null = null;
let previewImage: HTMLImageElement | null = null;
let resultsSection: HTMLElement | null = null;
let resultImage: HTMLImageElement | null = null;
let gallery: HTMLDivElement | null = null;
let styleInfo: HTMLParagraphElement | null = null;
let submitButton: HTMLButtonElement | null = null;
let downloadButton: HTMLButtonElement | null = null;
let styleShowcase: HTMLDivElement | null = null;
let remixOptionsContainer: HTMLDivElement | null = null;
let statusMessageEl: HTMLDivElement | null = null;
let statusTimelineEl: HTMLDivElement | null = null;
let statusTimelineList: HTMLOListElement | null = null;

let defaultButtonLabel = "Generate my headshot";

let primaryImage: GeneratedImage | null = null;
let primaryImageLabel = "headshot";
const styleCardElements: Record<string, HTMLButtonElement> = {};
const styleCardPreviewElements: Record<string, HTMLSpanElement> = {};
let remixCheckboxes: HTMLInputElement[] = [];

let timelineInterval: number | null = null;
let timelineMessages: string[] = [];
let timelineSteps: HTMLLIElement[] = [];
let timelineIndex = 0;

function applyStatusVariant(variant: StatusVariant) {
  if (!statusEl) {
    return;
  }

  statusEl.classList.remove("status--error");
  statusEl.classList.remove("status--success");
  if (variant === "error") {
    statusEl.classList.add("status--error");
  } else if (variant === "success") {
    statusEl.classList.add("status--success");
  }
}

function updateStatusMessage(message: string) {
  if (statusMessageEl) {
    statusMessageEl.textContent = message;
  } else if (statusEl) {
    statusEl.textContent = message;
  }
}

function setStatus(message: string, variant: StatusVariant = "default") {
  applyStatusVariant(variant);
  updateStatusMessage(message);
}

function togglePreview(show: boolean) {
  if (!previewContainer) {
    return;
  }
  previewContainer.hidden = !show;
  if (!show) {
    previewImage?.removeAttribute("src");
    clearStyleShowcasePreview();
  }
}

function toggleResults(show: boolean) {
  if (!resultsSection) {
    return;
  }
  resultsSection.hidden = !show;
}

function applyStyleTheme(style: string) {
  const details = styleDetails[style] ?? styleDetails.professional;
  // Use explicit null check so TS control-flow narrowing is clear in strict mode.
  if (styleInfo) {
    styleInfo.textContent = `${details.emoji} ${details.description}`;
  }
  document.body.dataset.theme = details.theme;
  highlightSelectedStyle(style);
}

function updateDownloadButton(image: GeneratedImage | null, label?: string) {
  if (!downloadButton) {
    return;
  }

  if (!image) {
    downloadButton.hidden = true;
    downloadButton.disabled = true;
    downloadButton.textContent = "Download headshot";
    return;
  }

  downloadButton.hidden = false;
  downloadButton.disabled = false;
  downloadButton.textContent = label ? `Download ${label}` : "Download headshot";
}

function setButtonBusy(isBusy: boolean, style: string) {
  if (!submitButton) {
    return;
  }

  const details = styleDetails[style] ?? styleDetails.professional;
  if (isBusy) {
    submitButton.disabled = true;
    submitButton.textContent = `Generating ${details.label}…`;
    submitButton.classList.add("button--loading");
  } else {
    submitButton.disabled = false;
    submitButton.textContent = defaultButtonLabel;
    submitButton.classList.remove("button--loading");
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read image"));
      }
    });
    reader.addEventListener("error", () => {
      reject(reader.error ?? new Error("Failed to read the selected image."));
    });
    reader.readAsDataURL(file);
  });
}

function extractBase64(dataUrl: string): string {
  const commaIndex = dataUrl.indexOf(",");
  if (commaIndex === -1) {
    return dataUrl;
  }
  return dataUrl.substring(commaIndex + 1);
}

function isInlineDataPart(part: ContentPart | undefined): part is InlineDataPart {
  if (!part) {
    return false;
  }
  return Boolean(part.inlineData && part.inlineData.data);
}

function collectGeneratedImages(resultImages: InlineDataPart[]): GeneratedImage[] {
  return resultImages.map((part) => ({
    mimeType: part.inlineData.mimeType,
    data: part.inlineData.data,
  }));
}

function renderRemixControls() {
  const container = remixOptionsContainer;
  if (!container) {
    return;
  }

  container.innerHTML = "";
  remixCheckboxes = remixOptions.map((option) => {
    const label = document.createElement("label");
    label.className = "remix-option";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = option.id;
    input.name = "promptRemix";

    const card = document.createElement("span");
    card.className = "remix-option__card";

    const icon = document.createElement("span");
    icon.className = "remix-option__icon";
    icon.textContent = option.icon;

    const labelText = document.createElement("span");
    labelText.className = "remix-option__label";
    labelText.textContent = option.label;

    const description = document.createElement("span");
    description.className = "remix-option__description";
    description.textContent = option.description;

    card.append(icon, labelText, description);
    label.append(input, card);
    container.appendChild(label);

    return input;
  });
}

function getSelectedRemixes(): RemixOption[] {
  if (!remixCheckboxes.length) {
    return [];
  }

  return remixCheckboxes
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => remixOptions.find((option) => option.id === checkbox.value) ?? null)
    .filter((option): option is RemixOption => Boolean(option));
}

function buildPrompt(basePrompt: string, remixes: RemixOption[]): string {
  if (!remixes.length) {
    return basePrompt;
  }

  const additions = remixes.map((option) => option.promptAddition).join(" ");
  return `${basePrompt}\n\n${additions}`;
}

function buildGenerationConfig(remixes: RemixOption[]): GenerationConfigOverrides | undefined {
  if (!remixes.length) {
    return undefined;
  }

  const config: GenerationConfigOverrides = {};
  remixes.forEach((option) => {
    if (typeof option.temperature === "number") {
      config.temperature = Math.max(config.temperature ?? DEFAULT_GENERATION_CONFIG.temperature, option.temperature);
    }
    if (typeof option.topP === "number") {
      config.topP = Math.max(config.topP ?? DEFAULT_GENERATION_CONFIG.topP, option.topP);
    }
  });

  return config;
}

function renderStyleShowcase() {
  if (!styleShowcase) {
    return;
  }

  styleShowcase.innerHTML = "";
  Object.entries(styleDetails).forEach(([style, details]) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "style-card";
    card.dataset.style = style;
    card.dataset.theme = details.theme;
    card.setAttribute("role", "listitem");
    card.setAttribute("aria-pressed", "false");

    const image = document.createElement("span");
    image.className = "style-card__image";

    const meta = document.createElement("span");
    meta.className = "style-card__meta";

    const labelEl = document.createElement("span");
    labelEl.className = "style-card__label";
    labelEl.textContent = `${details.emoji} ${details.label}`;

    const description = document.createElement("span");
    description.className = "style-card__description";
    description.textContent = details.description;

    meta.append(labelEl, description);
    card.append(image, meta);

    card.addEventListener("click", () => {
      if (!styleSelect) {
        return;
      }
      styleSelect.value = style;
      styleSelect.dispatchEvent(new Event("change", { bubbles: true }));
    });

    styleShowcase?.appendChild(card);
    styleCardElements[style] = card;
    styleCardPreviewElements[style] = image;
  });
}

function highlightSelectedStyle(style: string) {
  Object.entries(styleCardElements).forEach(([key, card]) => {
    const isActive = key === style;
    card.classList.toggle("style-card--active", isActive);
    card.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

function updateStyleShowcasePreview(dataUrl: string) {
  Object.values(styleCardPreviewElements).forEach((previewEl) => {
    previewEl.style.setProperty("--sample-image", `url(${dataUrl})`);
    previewEl.classList.add("style-card__image--has-preview");
  });
}

function clearStyleShowcasePreview() {
  Object.values(styleCardPreviewElements).forEach((previewEl) => {
    previewEl.style.removeProperty("--sample-image");
    previewEl.classList.remove("style-card__image--has-preview");
  });
}

function updateTimelineActiveStep(index: number) {
  timelineSteps.forEach((step, stepIndex) => {
    if (stepIndex < index) {
      step.classList.add("timeline__step--complete");
    } else {
      step.classList.remove("timeline__step--complete");
    }
    step.classList.toggle("timeline__step--active", stepIndex === index);
  });
}

function startProgressTimeline(messages: string[]) {
  const steps = messages.length ? messages : ["✨ Crafting your headshot…"];
  applyStatusVariant("default");
  updateStatusMessage(steps[0]);

  const timelineContainer = statusTimelineEl;
  const timelineList = statusTimelineList;
  if (!timelineContainer || !timelineList) {
    return;
  }

  if (timelineInterval !== null) {
    window.clearInterval(timelineInterval);
    timelineInterval = null;
  }

  timelineList.innerHTML = "";
  timelineMessages = steps.slice();
  timelineSteps = timelineMessages.map((message) => {
    const item = document.createElement("li");
    item.className = "timeline__step";
    item.textContent = message;
    timelineList.appendChild(item);
    return item;
  });
  timelineIndex = 0;
  updateTimelineActiveStep(0);
  timelineContainer.hidden = false;

  if (timelineMessages.length <= 1) {
    return;
  }

  timelineInterval = window.setInterval(() => {
    if (timelineIndex >= timelineMessages.length - 1) {
      if (timelineInterval !== null) {
        window.clearInterval(timelineInterval);
        timelineInterval = null;
      }
      return;
    }

    timelineIndex += 1;
    updateTimelineActiveStep(timelineIndex);
    updateStatusMessage(timelineMessages[timelineIndex]);

    if (timelineIndex >= timelineMessages.length - 1 && timelineInterval !== null) {
      window.clearInterval(timelineInterval);
      timelineInterval = null;
    }
  }, 2200);
}

function stopProgressTimeline() {
  if (timelineInterval !== null) {
    window.clearInterval(timelineInterval);
    timelineInterval = null;
  }
  timelineMessages = [];
  timelineSteps = [];
  timelineIndex = 0;
  if (statusTimelineEl) {
    statusTimelineEl.hidden = true;
  }
  statusTimelineList?.replaceChildren();
}

async function requestHeadshot(
  apiKey: string,
  file: File,
  prompt: string,
  overrides?: GenerationConfigOverrides,
): Promise<GeneratedImage[]> {
  const dataUrl = await readFileAsDataUrl(file);
  const base64 = extractBase64(dataUrl);
  const generationConfig = {
    ...DEFAULT_GENERATION_CONFIG,
    ...overrides,
  };

  const response = await fetch(
    `${GENERATE_ENDPOINT}/${MODEL_NAME}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: file.type || "image/jpeg",
                  data: base64,
                },
              },
            ],
          },
        ],
        generationConfig,
      }),
    },
  );

  let payload: GenerateContentResponse | null = null;

  if (!response.ok) {
    try {
      payload = (await response.json()) as GenerateContentResponse;
    } catch {
      // Ignore JSON parsing issues and use generic message.
    }

    const message = payload?.error?.message
      ? payload.error.message
      : `Generation failed with status ${response.status}.`;
    throw new Error(message);
  }

  payload = (await response.json()) as GenerateContentResponse;

  const inlineParts = (payload.candidates ?? [])
    .flatMap((candidate) => candidate.content?.parts ?? [])
    .filter(isInlineDataPart);

  if (!inlineParts.length) {
    const blockReason = payload.promptFeedback?.blockReason;
    if (blockReason) {
      throw new Error(`Generation blocked: ${blockReason}.`);
    }
    throw new Error("The Gemini API did not return any images.");
  }

  return collectGeneratedImages(inlineParts);
}

async function showPreview(file: File): Promise<void> {
  if (!previewImage) {
    return;
  }

  const currentSelection = file;
  try {
    const dataUrl = await readFileAsDataUrl(file);
    if (photoInput?.files?.[0] !== currentSelection) {
      return;
    }
    previewImage.src = dataUrl;
    updateStyleShowcasePreview(dataUrl);
    togglePreview(true);
  } catch (error) {
    console.error(error);
    stopProgressTimeline();
    setStatus("We couldn't load a preview of that image.", "error");
  }
}

function renderImages(images: GeneratedImage[], details: StyleDetails) {
  if (!images.length) {
    throw new Error("The Gemini API did not return any images.");
  }

  const [first, ...rest] = images;
  primaryImage = first;
  primaryImageLabel = details.label.toLowerCase().replace(/\s+/g, "-");
  // Narrow DOM elements explicitly and use local constants so TypeScript recognizes they are non-null.
  const resultImgEl = resultImage;
  const galleryEl = gallery;
  if (!resultImgEl || !galleryEl) {
    throw new Error("Unable to update the gallery.");
  }
  resultImgEl.src = `data:${first.mimeType};base64,${first.data}`;
  resultImgEl.alt = `${details.label} AI generated headshot`;
  updateDownloadButton(first, details.label);

  galleryEl.innerHTML = "";
  rest.forEach((image, index) => {
    const img = document.createElement("img");
    img.src = `data:${image.mimeType};base64,${image.data}`;
    img.alt = `${details.label} alternate headshot ${index + 1}`;
    galleryEl.appendChild(img);
  });

  toggleResults(true);
}

function initialize() {
  form = document.getElementById("headshotForm") as HTMLFormElement | null;
  photoInput = document.getElementById("photo") as HTMLInputElement | null;
  apiKeyInput = document.getElementById("apiKey") as HTMLInputElement | null;
  styleSelect = document.getElementById("style") as HTMLSelectElement | null;
  statusEl = document.getElementById("status") as HTMLDivElement | null;
  statusMessageEl = document.getElementById("statusMessage") as HTMLDivElement | null;
  statusTimelineEl = document.getElementById("statusTimeline") as HTMLDivElement | null;
  statusTimelineList = document.getElementById("statusTimelineSteps") as HTMLOListElement | null;
  previewContainer = document.getElementById("preview") as HTMLDivElement | null;
  previewImage = document.getElementById("previewImage") as HTMLImageElement | null;
  resultsSection = document.getElementById("results");
  resultImage = document.getElementById("resultImage") as HTMLImageElement | null;
  gallery = document.getElementById("gallery") as HTMLDivElement | null;
  styleInfo = document.getElementById("styleInfo") as HTMLParagraphElement | null;
  submitButton = document.getElementById("submitButton") as HTMLButtonElement | null;
  downloadButton = document.getElementById("downloadButton") as HTMLButtonElement | null;
  styleShowcase = document.getElementById("styleShowcase") as HTMLDivElement | null;
  remixOptionsContainer = document.getElementById("remixOptions") as HTMLDivElement | null;
  defaultButtonLabel = submitButton?.textContent ?? defaultButtonLabel;

  renderStyleShowcase();
  renderRemixControls();

  photoInput?.addEventListener("change", () => {
    const file = photoInput?.files?.[0];
    if (!file) {
      togglePreview(false);
      return;
    }
    void showPreview(file);
  });

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const apiKey = apiKeyInput?.value.trim() ?? "";
    const file = photoInput?.files?.[0];
    const style = styleSelect?.value ?? "professional";
    const details = styleDetails[style] ?? styleDetails.professional;

    if (!apiKey) {
      stopProgressTimeline();
      setStatus("Enter a valid Google API key.", "error");
      return;
    }

    if (!file) {
      stopProgressTimeline();
      setStatus("Upload a portrait image to continue.", "error");
      return;
    }

    applyStyleTheme(style);
    setButtonBusy(true, style);
    stopProgressTimeline();
    startProgressTimeline(details.loadingMessages);
    toggleResults(false);
    primaryImage = null;
    updateDownloadButton(null);

    try {
      const selectedRemixes = getSelectedRemixes();
      const prompt = buildPrompt(details.prompt, selectedRemixes);
      const generationOverrides = buildGenerationConfig(selectedRemixes);
      const images = await requestHeadshot(apiKey, file, prompt, generationOverrides);
      renderImages(images, details);
      stopProgressTimeline();
      setStatus(`${details.emoji} All done! Enjoy your ${details.label} headshot.`, "success");
    } catch (error) {
      console.error(error);
      stopProgressTimeline();
      const message = error instanceof Error ? error.message : "Unexpected error.";
      setStatus(message, "error");
    } finally {
      setButtonBusy(false, style);
    }
  });

  styleSelect?.addEventListener("change", () => {
    applyStyleTheme(styleSelect?.value ?? "professional");
  });

  downloadButton?.addEventListener("click", () => {
    if (!primaryImage) {
      return;
    }

    const link = document.createElement("a");
    link.href = `data:${primaryImage.mimeType};base64,${primaryImage.data}`;
    const extension = primaryImage.mimeType.split("/")[1] ?? "png";
    link.download = `ai-headshot-${primaryImageLabel}.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  applyStyleTheme(styleSelect?.value ?? "professional");
  updateDownloadButton(null);
  togglePreview(false);
  toggleResults(false);
  updateStatusMessage("");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize);
} else {
  initialize();
}

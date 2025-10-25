import {
  GoogleGenerativeAI,
  type GenerativeModel,
  type InlineDataPart,
  type Part,
} from "@google/generative-ai";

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

const MODEL_NAME = "gemini-2.5-flash-image";

const styleDetails: Record<string, StyleDetails> = {
  professional: {
    label: "Professional Sparkle",
    emoji: "✨",
    description: "Polished studio lighting with a touch of confetti flair.",
    theme: "professional",
    loadingMessages: [
      "✨ Polishing your professional sparkle…",
      "📸 Adjusting the softbox for maximum charisma…",
      "🪄 Adding just the right level of executive glitter…",
    ],
    prompt:
      "You are an imaginative portrait retoucher. Transform the provided person into a high-end corporate headshot that still keeps playful energy. Maintain their identity, preserve skin tone, and keep clothing natural. Use diffused studio lighting, a softly blurred background with hints of celebratory sparkle, and a crisp, modern finish.",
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
      "Create a vibrant 1980s-inspired studio portrait of the uploaded person. Keep their facial structure and expression recognizable. Style the scene with neon gradients, laser beams, and glam lighting straight from an 80s mall studio session. Embrace bold colors, soft airbrushed finishes, and playful accessories that match the decade.",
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
      "Turn the person in the reference image into a joyful vacation postcard portrait. Keep them instantly recognizable. Surround them with tropical sunlight, turquoise water, and lush greenery. Add playful wardrobe touches like breezy resort wear, sunglasses, or bright accessories. Capture relaxed happiness and saturated holiday colors.",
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
      "Reimagine the provided person as an 1800s oil painting. Preserve their unique facial features and expression. Use painterly brush strokes, rich warm lighting, and a dramatic museum-style backdrop. Dress them in period-appropriate attire with ornate detailing, and finish the portrait with subtle canvas texture and vignette lighting.",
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
      "Render the uploaded person as a cinematic cyberpunk hero. Maintain their identity while giving them futuristic styling. Bathe the portrait in holographic lighting, neon reflections, and rainy city ambience. Incorporate high-tech wardrobe or accessories and dramatic contrast, as if captured in a neon-lit alleyway.",
  },
};

const form = document.getElementById("headshotForm") as HTMLFormElement;
const photoInput = document.getElementById("photo") as HTMLInputElement;
const apiKeyInput = document.getElementById("apiKey") as HTMLInputElement;
const styleSelect = document.getElementById("style") as HTMLSelectElement;
const statusEl = document.getElementById("status") as HTMLDivElement;
const previewContainer = document.getElementById("preview") as HTMLDivElement;
const previewImage = document.getElementById("previewImage") as HTMLImageElement;
const resultsSection = document.getElementById("results") as HTMLElement;
const resultImage = document.getElementById("resultImage") as HTMLImageElement;
const gallery = document.getElementById("gallery") as HTMLDivElement;
const styleInfo = document.getElementById("styleInfo") as HTMLParagraphElement;
const submitButton = document.getElementById("submitButton") as HTMLButtonElement;

const defaultButtonLabel = submitButton?.textContent ?? "Generate my headshot";

let cachedApiKey = "";
let cachedModel: GenerativeModel | null = null;

function setStatus(message: string, variant: StatusVariant = "default") {
  statusEl.textContent = message;
  statusEl.classList.remove("status--error");
  statusEl.classList.remove("status--success");
  if (variant === "error") {
    statusEl.classList.add("status--error");
  } else if (variant === "success") {
    statusEl.classList.add("status--success");
  }
}

function togglePreview(show: boolean) {
  previewContainer.hidden = !show;
}

function toggleResults(show: boolean) {
  resultsSection.hidden = !show;
}

function randomMessage(messages: string[]): string {
  return messages[Math.floor(Math.random() * messages.length)];
}

function applyStyleTheme(style: string) {
  const details = styleDetails[style] ?? styleDetails.professional;
  if (styleInfo) {
    styleInfo.textContent = `${details.emoji} ${details.description}`;
  }
  document.body.dataset.theme = details.theme;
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

function isInlineDataPart(part: Part | undefined): part is InlineDataPart {
  if (!part) {
    return false;
  }
  const possible = part as InlineDataPart;
  return Boolean(possible.inlineData && possible.inlineData.data);
}

function collectGeneratedImages(resultImages: InlineDataPart[]): GeneratedImage[] {
  return resultImages.map((part) => ({
    mimeType: part.inlineData.mimeType,
    data: part.inlineData.data,
  }));
}

function getModel(apiKey: string): GenerativeModel {
  if (!cachedModel || cachedApiKey !== apiKey) {
    const client = new GoogleGenerativeAI(apiKey);
    cachedModel = client.getGenerativeModel({ model: MODEL_NAME });
    cachedApiKey = apiKey;
  }
  return cachedModel;
}

async function requestHeadshot(apiKey: string, file: File, style: string): Promise<GeneratedImage[]> {
  const details = styleDetails[style] ?? styleDetails.professional;
  const model = getModel(apiKey);
  const dataUrl = await readFileAsDataUrl(file);
  const base64 = extractBase64(dataUrl);

  const result = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [
          { text: details.prompt },
          {
            inlineData: {
              mimeType: file.type || "image/jpeg",
              data: base64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.95,
      topP: 0.9,
      responseMimeType: "image/png",
    },
  });

  const candidates = result.response.candidates ?? [];
  const inlineParts = candidates
    .flatMap((candidate) => candidate.content?.parts ?? [])
    .filter(isInlineDataPart);

  if (!inlineParts.length) {
    throw new Error("The Gemini API did not return any images.");
  }

  return collectGeneratedImages(inlineParts);
}

function showPreview(file: File) {
  const objectUrl = URL.createObjectURL(file);
  previewImage.src = objectUrl;
  previewImage.onload = () => URL.revokeObjectURL(objectUrl);
  togglePreview(true);
}

function renderImages(images: GeneratedImage[]) {
  if (!images.length) {
    throw new Error("The Gemini API did not return any images.");
  }

  const [first, ...rest] = images;
  resultImage.src = `data:${first.mimeType};base64,${first.data}`;
  resultImage.alt = "Primary AI generated headshot";

  gallery.innerHTML = "";
  rest.forEach((image, index) => {
    const img = document.createElement("img");
    img.src = `data:${image.mimeType};base64,${image.data}`;
    img.alt = `Alternate headshot ${index + 1}`;
    gallery.appendChild(img);
  });

  toggleResults(true);
}

photoInput.addEventListener("change", () => {
  const file = photoInput.files?.[0];
  if (!file) {
    togglePreview(false);
    return;
  }
  showPreview(file);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const apiKey = apiKeyInput.value.trim();
  const file = photoInput.files?.[0];
  const style = styleSelect.value;
  const details = styleDetails[style] ?? styleDetails.professional;

  if (!apiKey) {
    setStatus("Enter a valid Google API key.", "error");
    return;
  }

  if (!file) {
    setStatus("Upload a portrait image to continue.", "error");
    return;
  }

  applyStyleTheme(style);
  setButtonBusy(true, style);
  setStatus(randomMessage(details.loadingMessages));
  toggleResults(false);

  try {
    const images = await requestHeadshot(apiKey, file, style);
    renderImages(images);
    setStatus(`${details.emoji} All done! Enjoy your ${details.label} headshot.`, "success");
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "Unexpected error.";
    setStatus(message, "error");
  } finally {
    setButtonBusy(false, style);
  }
});

styleSelect.addEventListener("change", () => {
  applyStyleTheme(styleSelect.value);
});

applyStyleTheme(styleSelect.value);

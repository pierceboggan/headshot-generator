interface InlineImage {
  mimeType: string;
  data: string; // base64 string
}

interface NanoBananaRequest {
  style: string;
  reference: InlineImage;
  guidanceScale?: number;
  negativePrompt?: string;
}

interface NanoBananaResponseImage {
  mimeType: string;
  data: string; // base64 encoded image bytes
  width?: number;
  height?: number;
}

interface NanoBananaResponse {
  images?: NanoBananaResponseImage[];
  processingTimeMs?: number;
  warnings?: string[];
  error?: {
    message: string;
    status?: string;
  };
}

const apiHost = "https://generativelanguage.googleapis.com";
const modelPath = "/v1beta/models/nano-banana-headshot-001:generate";

type StatusVariant = "default" | "error" | "success";

interface StyleDetails {
  label: string;
  emoji: string;
  description: string;
  theme: string;
  loadingMessages: string[];
}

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

async function requestHeadshot(apiKey: string, payload: NanoBananaRequest): Promise<NanoBananaResponse> {
  const url = new URL(modelPath, apiHost);
  url.searchParams.set("key", apiKey);

  const response = await fetch(url.toString(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const json = (await response.json()) as NanoBananaResponse;

  if (!response.ok) {
    const errorMessage = json?.error?.message ?? response.statusText;
    throw new Error(errorMessage || "Headshot generation failed.");
  }

  return json;
}

function showPreview(file: File) {
  const objectUrl = URL.createObjectURL(file);
  previewImage.src = objectUrl;
  previewImage.onload = () => URL.revokeObjectURL(objectUrl);
  togglePreview(true);
}

function renderImages(images: NanoBananaResponseImage[]) {
  if (!images.length) {
    throw new Error("The Nano Banana API did not return any images.");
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
    const dataUrl = await readFileAsDataUrl(file);
    const base64 = extractBase64(dataUrl);

    const payload: NanoBananaRequest = {
      style,
      reference: {
        mimeType: file.type || "image/jpeg",
        data: base64,
      },
      guidanceScale: 1.35,
    };

    const response = await requestHeadshot(apiKey, payload);
    const images = response.images ?? [];
    renderImages(images);

    const timing = response.processingTimeMs
      ? ` (processed in ${(response.processingTimeMs / 1000).toFixed(1)}s)`
      : "";
    setStatus(`${details.emoji} All done! Enjoy your ${details.label} headshot${timing}.`, "success");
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

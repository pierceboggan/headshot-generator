var _a;
import { GoogleGenerativeAI, } from "@google/generative-ai";
const MODEL_NAME = "gemini-2.5-flash-image";
const styleDetails = {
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
        prompt: "You are an imaginative portrait retoucher. Transform the provided person into a high-end corporate headshot that still keeps playful energy. Maintain their identity, preserve skin tone, and keep clothing natural. Use diffused studio lighting, a softly blurred background with hints of celebratory sparkle, and a crisp, modern finish.",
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
        prompt: "Create a vibrant 1980s-inspired studio portrait of the uploaded person. Keep their facial structure and expression recognizable. Style the scene with neon gradients, laser beams, and glam lighting straight from an 80s mall studio session. Embrace bold colors, soft airbrushed finishes, and playful accessories that match the decade.",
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
        prompt: "Turn the person in the reference image into a joyful vacation postcard portrait. Keep them instantly recognizable. Surround them with tropical sunlight, turquoise water, and lush greenery. Add playful wardrobe touches like breezy resort wear, sunglasses, or bright accessories. Capture relaxed happiness and saturated holiday colors.",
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
        prompt: "Reimagine the provided person as an 1800s oil painting. Preserve their unique facial features and expression. Use painterly brush strokes, rich warm lighting, and a dramatic museum-style backdrop. Dress them in period-appropriate attire with ornate detailing, and finish the portrait with subtle canvas texture and vignette lighting.",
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
        prompt: "Render the uploaded person as a cinematic cyberpunk hero. Maintain their identity while giving them futuristic styling. Bathe the portrait in holographic lighting, neon reflections, and rainy city ambience. Incorporate high-tech wardrobe or accessories and dramatic contrast, as if captured in a neon-lit alleyway.",
    },
};
const form = document.getElementById("headshotForm");
const photoInput = document.getElementById("photo");
const apiKeyInput = document.getElementById("apiKey");
const styleSelect = document.getElementById("style");
const statusEl = document.getElementById("status");
const previewContainer = document.getElementById("preview");
const previewImage = document.getElementById("previewImage");
const resultsSection = document.getElementById("results");
const resultImage = document.getElementById("resultImage");
const gallery = document.getElementById("gallery");
const styleInfo = document.getElementById("styleInfo");
const submitButton = document.getElementById("submitButton");
const defaultButtonLabel = (_a = submitButton === null || submitButton === void 0 ? void 0 : submitButton.textContent) !== null && _a !== void 0 ? _a : "Generate my headshot";
let cachedApiKey = "";
let cachedModel = null;
function setStatus(message, variant = "default") {
    statusEl.textContent = message;
    statusEl.classList.remove("status--error");
    statusEl.classList.remove("status--success");
    if (variant === "error") {
        statusEl.classList.add("status--error");
    }
    else if (variant === "success") {
        statusEl.classList.add("status--success");
    }
}
function togglePreview(show) {
    previewContainer.hidden = !show;
}
function toggleResults(show) {
    resultsSection.hidden = !show;
}
function randomMessage(messages) {
    return messages[Math.floor(Math.random() * messages.length)];
}
function applyStyleTheme(style) {
    var _a;
    const details = (_a = styleDetails[style]) !== null && _a !== void 0 ? _a : styleDetails.professional;
    if (styleInfo) {
        styleInfo.textContent = `${details.emoji} ${details.description}`;
    }
    document.body.dataset.theme = details.theme;
}
function setButtonBusy(isBusy, style) {
    var _a;
    if (!submitButton) {
        return;
    }
    const details = (_a = styleDetails[style]) !== null && _a !== void 0 ? _a : styleDetails.professional;
    if (isBusy) {
        submitButton.disabled = true;
        submitButton.textContent = `Generating ${details.label}…`;
        submitButton.classList.add("button--loading");
    }
    else {
        submitButton.disabled = false;
        submitButton.textContent = defaultButtonLabel;
        submitButton.classList.remove("button--loading");
    }
}
function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.addEventListener("load", () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
            }
            else {
                reject(new Error("Unable to read image"));
            }
        });
        reader.addEventListener("error", () => {
            var _a;
            reject((_a = reader.error) !== null && _a !== void 0 ? _a : new Error("Failed to read the selected image."));
        });
        reader.readAsDataURL(file);
    });
}
function extractBase64(dataUrl) {
    const commaIndex = dataUrl.indexOf(",");
    if (commaIndex === -1) {
        return dataUrl;
    }
    return dataUrl.substring(commaIndex + 1);
}
function isInlineDataPart(part) {
    if (!part) {
        return false;
    }
    const possible = part;
    return Boolean(possible.inlineData && possible.inlineData.data);
}
function collectGeneratedImages(resultImages) {
    return resultImages.map((part) => ({
        mimeType: part.inlineData.mimeType,
        data: part.inlineData.data,
    }));
}
function getModel(apiKey) {
    if (!cachedModel || cachedApiKey !== apiKey) {
        const client = new GoogleGenerativeAI(apiKey);
        cachedModel = client.getGenerativeModel({ model: MODEL_NAME });
        cachedApiKey = apiKey;
    }
    return cachedModel;
}
async function requestHeadshot(apiKey, file, style) {
    var _a, _b;
    const details = (_a = styleDetails[style]) !== null && _a !== void 0 ? _a : styleDetails.professional;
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
    const candidates = (_b = result.response.candidates) !== null && _b !== void 0 ? _b : [];
    const inlineParts = candidates
        .flatMap((candidate) => { var _a, _b; return (_b = (_a = candidate.content) === null || _a === void 0 ? void 0 : _a.parts) !== null && _b !== void 0 ? _b : []; })
        .filter(isInlineDataPart);
    if (!inlineParts.length) {
        throw new Error("The Gemini API did not return any images.");
    }
    return collectGeneratedImages(inlineParts);
}
function showPreview(file) {
    const objectUrl = URL.createObjectURL(file);
    previewImage.src = objectUrl;
    previewImage.onload = () => URL.revokeObjectURL(objectUrl);
    togglePreview(true);
}
function renderImages(images) {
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
    var _a;
    const file = (_a = photoInput.files) === null || _a === void 0 ? void 0 : _a[0];
    if (!file) {
        togglePreview(false);
        return;
    }
    showPreview(file);
});
form.addEventListener("submit", async (event) => {
    var _a, _b;
    event.preventDefault();
    const apiKey = apiKeyInput.value.trim();
    const file = (_a = photoInput.files) === null || _a === void 0 ? void 0 : _a[0];
    const style = styleSelect.value;
    const details = (_b = styleDetails[style]) !== null && _b !== void 0 ? _b : styleDetails.professional;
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
    }
    catch (error) {
        console.error(error);
        const message = error instanceof Error ? error.message : "Unexpected error.";
        setStatus(message, "error");
    }
    finally {
        setButtonBusy(false, style);
    }
});
styleSelect.addEventListener("change", () => {
    applyStyleTheme(styleSelect.value);
});
applyStyleTheme(styleSelect.value);

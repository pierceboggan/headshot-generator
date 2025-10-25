var _a;
import { GoogleGenerativeAI, } from "@google/generative-ai";
const MODEL_NAME = "gemini-2.5-flash-image";
const styleDetails = {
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
        prompt: "You are an experienced portrait retoucher. Create a clean, executive headshot of the provided person suitable for professional profiles. Maintain their identity, natural skin texture, and realistic clothing. Use soft studio lighting, a neutral blurred background, and a crisp professional finish. Do not add any text, logos, or decorative overlays.",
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
        prompt: "Reimagine the provided person as if captured on a cinematic movie set. Keep their likeness while adding dramatic lighting, shallow depth of field, and a refined wardrobe. Use moody backlighting, subtle film grain, and a dark gradient background. Do not add any text, logos, or on-screen graphics.",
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
        prompt: "Create a high-end magazine editorial portrait of the uploaded person. Preserve their identity while enhancing styling with modern fashion details, crisp lighting, and a minimalist studio backdrop. Emphasize confident posing and art direction. Do not add any text, headlines, or cover callouts.",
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
        prompt: "Render the provided person with 1920s Art Deco glamour. Keep their facial features accurate while adding elegant hair styling, luxe attire, and geometric gold accents. Use warm studio lighting, a stylized backdrop, and subtle film grain. Do not add any text, typography, or signage.",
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
        prompt: "Produce a natural outdoor lifestyle headshot of the provided person. Maintain their likeness and natural complexion while placing them in softly blurred greenery or city park scenery at golden hour. Keep wardrobe casual-professional and lighting bright yet flattering. Do not add any text, logos, or signage.",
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
        prompt: "Transform the uploaded person into a majestic fantasy royal portrait. Preserve their identity while adding ornate wardrobe, soft magical lighting, and a cinematic, misty backdrop. Keep the finish elegant and painterly. Do not add any text, sigils, or runes.",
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
        prompt: "Create a vibrant 1980s-inspired studio portrait of the uploaded person. Keep their facial structure and expression recognizable. Style the scene with neon gradients, laser beams, and glam lighting straight from an 80s mall studio session. Embrace bold colors, soft airbrushed finishes, and playful accessories that match the decade. Do not add any text, logos, or retro typography.",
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
        prompt: "Turn the person in the reference image into a joyful vacation postcard portrait. Keep them instantly recognizable. Surround them with tropical sunlight, turquoise water, and lush greenery. Add playful wardrobe touches like breezy resort wear, sunglasses, or bright accessories. Capture relaxed happiness and saturated holiday colors. Do not add any text, postcards, or travel logos.",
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
        prompt: "Reimagine the provided person as an 1800s oil painting. Preserve their unique facial features and expression. Use painterly brush strokes, rich warm lighting, and a dramatic museum-style backdrop. Dress them in period-appropriate attire with ornate detailing, and finish the portrait with subtle canvas texture and vignette lighting. Do not add any signatures, plaques, or text.",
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
        prompt: "Render the uploaded person as a cinematic cyberpunk hero. Maintain their identity while giving them futuristic styling. Bathe the portrait in holographic lighting, neon reflections, and rainy city ambience. Incorporate high-tech wardrobe or accessories and dramatic contrast, as if captured in a neon-lit alleyway. Do not add any text, HUD elements, or holographic captions.",
    },
};
let form = null;
let photoInput = null;
let apiKeyInput = null;
let styleSelect = null;
let statusEl = null;
let previewContainer = null;
let previewImage = null;
let resultsSection = null;
let resultImage = null;
let gallery = null;
let styleInfo = null;
let submitButton = null;
let downloadButton = null;
let defaultButtonLabel = "Generate my headshot";
let cachedApiKey = "";
let cachedModel = null;
let primaryImage = null;
let primaryImageLabel = "headshot";
function setStatus(message, variant = "default") {
    if (!statusEl) {
        return;
    }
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
    if (!previewContainer) {
        return;
    }
    previewContainer.hidden = !show;
}
function toggleResults(show) {
    if (!resultsSection) {
        return;
    }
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
function updateDownloadButton(image, label) {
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
    if (!previewImage) {
        return;
    }
    previewImage.src = objectUrl;
    previewImage.onload = () => URL.revokeObjectURL(objectUrl);
    togglePreview(true);
}
function renderImages(images, details) {
    if (!images.length) {
        throw new Error("The Gemini API did not return any images.");
    }
    const [first, ...rest] = images;
    primaryImage = first;
    primaryImageLabel = details.label.toLowerCase().replace(/\s+/g, "-");
    if (!resultImage || !gallery) {
        throw new Error("Unable to update the gallery.");
    }
    resultImage.src = `data:${first.mimeType};base64,${first.data}`;
    resultImage.alt = `${details.label} AI generated headshot`;
    updateDownloadButton(first, details.label);
    gallery.innerHTML = "";
    rest.forEach((image, index) => {
        const img = document.createElement("img");
        img.src = `data:${image.mimeType};base64,${image.data}`;
        img.alt = `${details.label} alternate headshot ${index + 1}`;
        gallery.appendChild(img);
    });
    toggleResults(true);
}
function initialize() {
    var _a, _b;
    form = document.getElementById("headshotForm");
    photoInput = document.getElementById("photo");
    apiKeyInput = document.getElementById("apiKey");
    styleSelect = document.getElementById("style");
    statusEl = document.getElementById("status");
    previewContainer = document.getElementById("preview");
    previewImage = document.getElementById("previewImage");
    resultsSection = document.getElementById("results");
    resultImage = document.getElementById("resultImage");
    gallery = document.getElementById("gallery");
    styleInfo = document.getElementById("styleInfo");
    submitButton = document.getElementById("submitButton");
    downloadButton = document.getElementById("downloadButton");
    defaultButtonLabel = (_a = submitButton === null || submitButton === void 0 ? void 0 : submitButton.textContent) !== null && _a !== void 0 ? _a : defaultButtonLabel;
    photoInput === null || photoInput === void 0 ? void 0 : photoInput.addEventListener("change", () => {
        var _a;
        const file = (_a = photoInput.files) === null || _a === void 0 ? void 0 : _a[0];
        if (!file) {
            togglePreview(false);
            return;
        }
        showPreview(file);
    });
    form === null || form === void 0 ? void 0 : form.addEventListener("submit", async (event) => {
        var _a, _b;
        event.preventDefault();
        const apiKey = ((_a = apiKeyInput === null || apiKeyInput === void 0 ? void 0 : apiKeyInput.value) !== null && _a !== void 0 ? _a : "").trim();
        const file = (_b = photoInput === null || photoInput === void 0 ? void 0 : photoInput.files) === null || _b === void 0 ? void 0 : _b[0];
        const style = (styleSelect === null || styleSelect === void 0 ? void 0 : styleSelect.value) || "professional";
        const details = styleDetails[style] || styleDetails.professional;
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
        primaryImage = null;
        updateDownloadButton(null);
        try {
            const images = await requestHeadshot(apiKey, file, style);
            renderImages(images, details);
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
    styleSelect === null || styleSelect === void 0 ? void 0 : styleSelect.addEventListener("change", () => {
        var _a;
        applyStyleTheme(((_a = styleSelect === null || styleSelect === void 0 ? void 0 : styleSelect.value) !== null && _a !== void 0 ? _a : "professional"));
    });
    downloadButton === null || downloadButton === void 0 ? void 0 : downloadButton.addEventListener("click", () => {
        if (!primaryImage) {
            return;
        }
        const link = document.createElement("a");
        link.href = `data:${primaryImage.mimeType};base64,${primaryImage.data}`;
        const extension = primaryImage.mimeType.split("/")[1] || "png";
        link.download = `ai-headshot-${primaryImageLabel}.${extension}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
    applyStyleTheme(((_b = styleSelect === null || styleSelect === void 0 ? void 0 : styleSelect.value) !== null && _b !== void 0 ? _b : "professional"));
    updateDownloadButton(null);
    togglePreview(false);
    toggleResults(false);
}
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
}
else {
    initialize();
}

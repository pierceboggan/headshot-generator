"use strict";
var _a;
const apiHost = "https://generativelanguage.googleapis.com";
const modelPath = "/v1beta/models/nano-banana-headshot-001:generate";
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
async function requestHeadshot(apiKey, payload) {
    var _a, _b;
    const url = new URL(modelPath, apiHost);
    url.searchParams.set("key", apiKey);
    const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });
    const json = (await response.json());
    if (!response.ok) {
        const errorMessage = (_b = (_a = json === null || json === void 0 ? void 0 : json.error) === null || _a === void 0 ? void 0 : _a.message) !== null && _b !== void 0 ? _b : response.statusText;
        throw new Error(errorMessage || "Headshot generation failed.");
    }
    return json;
}
function showPreview(file) {
    const objectUrl = URL.createObjectURL(file);
    previewImage.src = objectUrl;
    previewImage.onload = () => URL.revokeObjectURL(objectUrl);
    togglePreview(true);
}
function renderImages(images) {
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
    var _a;
    const file = (_a = photoInput.files) === null || _a === void 0 ? void 0 : _a[0];
    if (!file) {
        togglePreview(false);
        return;
    }
    showPreview(file);
});
form.addEventListener("submit", async (event) => {
    var _a, _b, _c;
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
        const dataUrl = await readFileAsDataUrl(file);
        const base64 = extractBase64(dataUrl);
        const payload = {
            style,
            reference: {
                mimeType: file.type || "image/jpeg",
                data: base64,
            },
            guidanceScale: 1.35,
        };
        const response = await requestHeadshot(apiKey, payload);
        const images = (_c = response.images) !== null && _c !== void 0 ? _c : [];
        renderImages(images);
        const timing = response.processingTimeMs
            ? ` (processed in ${(response.processingTimeMs / 1000).toFixed(1)}s)`
            : "";
        setStatus(`${details.emoji} All done! Enjoy your ${details.label} headshot${timing}.`, "success");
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

# Qwen 3 1.7B — Offline WebGPU Chat (GitHub Pages Ready)

A pure **HTML, CSS, and Vanilla JavaScript** ChatGPT/Gemini-style web app that runs **Qwen 3 1.7B** completely offline in your browser using **WebGPU (`@mlc-ai/web-llm`)** and a **Service Worker**.

## Why the AI Model Weights Are Not Inside This ZIP
- **Model size:** Even 4-bit quantized (`Qwen3-1.7B-q4f16_1-MLC`), the model weights are **~1.1 GB**.
- **GitHub Pages limits:** GitHub blocks files over **100 MB** and enforces a **1 GB published site limit** on GitHub Pages, so committing raw model weights directly into a GitHub Pages repository will fail.
- **How offline works instead:** On your **first visit**, click **Load / Cache Model**. Your browser downloads `Qwen3-1.7B-q4f16_1-MLC` once from Hugging Face and saves it permanently in your browser's **Cache Storage**. The Service Worker (`sw.js`) also caches the webpage and JS libraries. After that, you can **turn off Wi-Fi / internet completely** and reload the page — everything works 100% offline.

## Deploy to GitHub Pages (3 Steps)
1. Create a new public repository on GitHub (e.g., `qwen3-offline-chat`).
2. Extract this ZIP and upload all 5 files (`index.html`, `style.css`, `app.js`, `sw.js`, `manifest.json`) to the root of the repository.
3. Go to **Settings -> Pages**, set **Source** to `Deploy from a branch`, select `main` and `/ (root)`, and click **Save**.
4. Open your `https://<username>.github.io/qwen3-offline-chat/` URL in **Chrome 113+**, **Edge 113+**, or **Safari 18+**.

## Features
- **Qwen 3 1.7B (`q4f16_1` + `q4f32_1` fallback)** and **Qwen 3 0.6B** lightweight option
- **Thinking Mode toggle** with collapsible `<think>` reasoning blocks
- **Real-time streaming** with tokens/sec speed indicator and Stop button
- **Markdown & code blocks** with one-click copy
- **Local chat history** saved in `localStorage`
- **PWA + Service Worker** for full offline reloads

## Requirements
- A browser with **WebGPU** enabled (Chrome 113+, Edge 113+, Safari 18+)
- Served over **HTTPS** (GitHub Pages does this automatically) or `http://localhost`
- ~2 GB available GPU VRAM / unified memory for `Qwen3-1.7B-q4f16_1-MLC`

---
name: gemini-api
description: "Build applications and workflows with the official Google Gemini GenAI SDKs (@google/genai for JS/TS and google-genai for Python), including structured outputs (responseSchema), multimodal understanding (images, audio, video, PDFs), streaming, and function calling. Rejects legacy deprecated SDKs."
license: MIT
---

# Gemini API Integration Skill (`@google/genai` & `google-genai`)

Gunakan skill ini saat mengintegrasikan Google Gemini API di Node.js/TypeScript atau Python menggunakan SDK GenAI resmi generasi terbaru.

## Aturan SDK Wajib (Anti-Legacy)

- **JavaScript / TypeScript**: Gunakan **hanya** `@google/genai`. **DILARANG** memakai `@google/generative-ai` atau pola lama `GoogleGenerativeAI` / `getGenerativeModel()`.
- **Python**: Gunakan **hanya** `google-genai` (`from google import genai`). **DILARANG** memakai `google-generativeai` (`genai.configure(...)` / `GenerativeModel(...)`).
- **Kredensial**: Baca `process.env.GEMINI_API_KEY` (atau `os.environ["GEMINI_API_KEY"]`); **jangan pernah** menaruh API key di kode sumber, test, atau file konfigurasi Git.

## Pemilihan Model Terkini (2026)

| Kebutuhan | Model yang Direkomendasikan |
|---|---|
| Tugas umum, multimodal, coding, tool use | `gemini-2.5-flash` (cepat, seimbang) atau `gemini-2.5-pro` (penalaran kompleks) |
| Latensi ultra-rendah / klasifikasi volume tinggi | `gemini-2.5-flash-lite` |
| Generasi gambar (bila tersedia di tier akun) | `imagen-3.0-generate-002` / model Gemini image terbaru |

*(Jika pengguna meminta model alias spesifik seperti seri Gemini 3/2.5 terbaru dari dokumentasi resmi akun mereka, hormati spesifikasi model eksplisit pengguna.)*

## Pola Resmi JavaScript / TypeScript (`@google/genai`)

```bash
npm install @google/genai
```

```ts
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// 1. Teks & Structured Output (responseSchema)
const response = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: "Ekstrak nama paket dan 3 risiko utamanya dari catatan rilis berikut.",
  config: {
    responseMimeType: "application/json",
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        packageName: { type: Type.STRING },
        risks: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["packageName", "risks"],
    },
  },
});

const parsed = JSON.parse(response.text ?? "{}");
```

### Multimodal (Gambar / Audio / Video / PDF via Files API)

```ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const uploaded = await ai.files.upload({
  file: "./path/to/video-or-pdf.pdf",
  config: { mimeType: "application/pdf" },
});

const result = await ai.models.generateContent({
  model: "gemini-2.5-flash",
  contents: [uploaded, "Ringkas poin metodologi utama dokumen ini."],
});
```

## Pola Resmi Python (`google-genai`)

```bash
pip install google-genai pydantic
```

```python
import os
from google import genai
from google.genai import types
from pydantic import BaseModel

class SummaryOutput(BaseModel):
    title: str
    bullet_points: list[str]

client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Ringkas arsitektur sistem ini secara terstruktur.",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=SummaryOutput,
    ),
)
print(response.text)
```

## Guardrail Keamanan & Produksi

1. Selalu tangani timeout, HTTP 429 (*rate limit* dengan *exponential backoff*), dan `response.text` kosong/terfilter.
2. Untuk frontend web/mobile, **jangan** memanggil Gemini API langsung dari browser dengan `GEMINI_API_KEY` statis — arahkan melalui backend proxy atau server endpoint.
3. Validasi output terstruktur dari `responseSchema` sebelum menulis ke database atau mengeksekusi logika bisnis.

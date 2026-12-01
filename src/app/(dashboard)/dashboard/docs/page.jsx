"use client";

import React, { useState } from "react";
import { Copy, Terminal, Sparkles } from "lucide-react";
import PageHeader from "@/Components/dashboard/PageHeader";
import { useToast } from "@/Components/dashboard/ToastProvider";

const BASE_URL = "https://telecloud.netbus.online";

const NextJsIcon = () => (
  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12c2.54 0 4.894-.79 6.834-2.135l-8.95-11.61v6.995h-1.6V7.2h1.6l9.654 12.523A11.96 11.96 0 0 0 24 12c0-6.627-5.373-12-12-12Zm3.6 14.4-1.6-2.075V7.2h1.6v7.2Z" />
  </svg>
);

const NodeJsIcon = () => (
  <svg className="w-3.5 h-3.5 text-emerald-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M11.998 24a2.39 2.39 0 0 1-1.193-.32l-3.8-2.25c-.568-.318-.29-.43-.104-.495.758-.263.91-.323 1.718-.781.084-.048.195-.03.281.02l2.92 1.734c.105.058.254.058.35 0l11.385-6.573c.105-.06.172-.18.172-.303V3.886c0-.125-.067-.244-.174-.305L12.17-2.99a.355.355 0 0 0-.345 0L.44 3.58a.356.356 0 0 0-.176.306v13.146c0 .123.068.242.175.302l3.12 1.802c1.693.846 2.728-.15 2.728-1.152V5.004c0-.183.147-.33.33-.33h1.442c.18 0 .33.147.33.33v12.98c0 2.26-1.23 3.555-3.374 3.555-.658 0-1.176 0-2.625-.712L-.7 19.092A2.392 2.392 0 0 1-1.9 17.03V3.886c0-.854.458-1.646 1.2-2.07L10.685-4.75a2.47 2.47 0 0 1 2.4 0l11.385 6.567c.742.424 1.2 1.216 1.2 2.07v13.146c0 .854-.458 1.646-1.2 2.07L13.19 23.68a2.39 2.39 0 0 1-1.192.32Z" />
  </svg>
);

const PhpIcon = () => (
  <svg className="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 4.5C5.373 4.5 0 7.858 0 12s5.373 7.5 12 7.5 12-3.358 12-7.5-5.373-7.5-12-7.5Zm-4.95 9.95H5.5l.65-3.35H4.9l.25-1.3h2.8l-.9 4.65Zm4.15 0H9.7l.4-2.05H8.6l-.4 2.05H6.7l.9-4.65h1.5l-.35 1.75h1.5l.35-1.75h1.5l-.9 4.65Zm5.55-1.5c-.35.95-1.15 1.5-2.35 1.5h-1.25l-.3 1.5h-1.5l1.2-6.15h2.65c1.35 0 2.05.75 1.75 2.15l-.2 1Z" />
  </svg>
);

const EXAMPLES = [
  {
    title: "1. Upload File (Photo, Video, PDF)",
    method: "POST",
    endpoint: `${BASE_URL}/api/files/upload`,
    snippets: {
      nextjs: `const form = new FormData();
form.append("file", fileInput.files[0]);
form.append("projectId", "YOUR_PROJECT_ID");
const res = await fetch("${BASE_URL}/api/files/upload", { method: "POST", body: form });
const { file } = await res.json();`,
      nodejs: `import fs from "fs";
const form = new FormData();
form.append("file", new Blob([fs.readFileSync("./photo.png")]), "photo.png");
form.append("projectId", "YOUR_PROJECT_ID");
const res = await fetch("${BASE_URL}/api/files/upload", { method: "POST", body: form });`,
      php: `$ch = curl_init("${BASE_URL}/api/files/upload");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, [
  "projectId" => "YOUR_PROJECT_ID",
  "file" => new CURLFile("photo.png")
]);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);`,
    },
  },
  {
    title: "2. Serve & Transform Image (Cloudinary-style)",
    method: "GET",
    endpoint: `${BASE_URL}/api/files/[fileId]/download?w=400&h=300&f=webp&q=80`,
    snippets: {
      nextjs: `<img
  src="${BASE_URL}/api/files/FILE_ID/download?token=SHARE_TOKEN.webp&w=400&h=300&f=webp"
  alt="TeleCloud Media"
/>`,
      nodejs: `const url = "${BASE_URL}/api/files/FILE_ID/download?token=SHARE_TOKEN.webp&w=400&h=300&f=webp";
const res = await fetch(url);
const buffer = Buffer.from(await res.arrayBuffer());`,
      php: `$url = "${BASE_URL}/api/files/FILE_ID/download?token=SHARE_TOKEN.webp&w=400&h=300&f=webp";
echo '<img src="' . htmlspecialchars($url) . '" alt="TeleCloud Media" />';`,
    },
  },
  {
    title: "3. Create Public / Expiring Share Link",
    method: "POST",
    endpoint: `${BASE_URL}/api/files/[fileId]/share`,
    snippets: {
      nextjs: `const res = await fetch("${BASE_URL}/api/files/FILE_ID/share", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ expiresInDays: 7 }),
});
const { shareUrl } = await res.json();`,
      nodejs: `const res = await fetch("${BASE_URL}/api/files/FILE_ID/share", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ expiresInDays: 7 }),
});
const { shareUrl } = await res.json();`,
      php: `$ch = curl_init("${BASE_URL}/api/files/FILE_ID/share");
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode(["expiresInDays" => 7]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$data = json_decode(curl_exec($ch), true);`,
    },
  },
  {
    title: "4. List & Delete Project Files",
    method: "GET / DELETE",
    endpoint: `${BASE_URL}/api/files?projectId=YOUR_PROJECT_ID`,
    snippets: {
      nextjs: `const { files } = await (await fetch("${BASE_URL}/api/files?projectId=YOUR_PROJECT_ID")).json();
await fetch(\`${BASE_URL}/api/files/\${files[0].id}\`, { method: "DELETE" });`,
      nodejs: `const { files } = await (await fetch("${BASE_URL}/api/files?projectId=YOUR_PROJECT_ID")).json();
await fetch(\`${BASE_URL}/api/files/\${files[0].id}\`, { method: "DELETE" });`,
      php: `$files = json_decode(file_get_contents("${BASE_URL}/api/files?projectId=YOUR_PROJECT_ID"), true);
$ch = curl_init("${BASE_URL}/api/files/" . $files["files"][0]["id"]);
curl_setopt($ch, CURLOPT_CUSTOMREQUEST, "DELETE");
curl_exec($ch);`,
    },
  },
];

const AI_PROMPT = `Integrate TeleCloud (${BASE_URL}) as my cloud media storage and CDN:
1. Upload files (images, videos, PDFs) via POST ${BASE_URL}/api/files/upload using FormData with "file" and "projectId".
2. Create public or 7-day expiring share links via POST ${BASE_URL}/api/files/[fileId]/share.
3. Render & transform images on the fly using GET ${BASE_URL}/api/files/[fileId]/download?token=SHARE_TOKEN.webp&w=400&h=300&f=webp&q=80.
4. List or delete files via GET/DELETE ${BASE_URL}/api/files.`;

export default function DocsPage() {
  const { addToast } = useToast();
  const [lang, setLang] = useState("nextjs");

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="API Documentation"
        description={`Quick-start integration guide for ${BASE_URL}`}
        actions={
          <div className="flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            {[
              { id: "nextjs", label: "Next.js", icon: NextJsIcon },
              { id: "nodejs", label: "Node.js", icon: NodeJsIcon },
              { id: "php", label: "PHP", icon: PhpIcon },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLang(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    lang === tab.id
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  <Icon />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        }
      />

      <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 flex items-center gap-3 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
        <Terminal size={16} className="shrink-0 text-blue-600" />
        <span>
          Production Base URL:{" "}
          <code className="font-mono font-bold">{BASE_URL}</code>
        </span>
      </div>

      {/* AI Integration Prompt */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 to-blue-50/60 p-6 dark:border-indigo-900 dark:from-indigo-950/40 dark:to-blue-950/30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles size={17} className="text-indigo-600" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              AI Integration Prompt (ChatGPT / Claude / Cursor)
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(AI_PROMPT);
              addToast("AI prompt copied", "success");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            <Copy size={13} /> Copy AI Prompt
          </button>
        </div>
        <pre className="rounded-xl bg-white/90 dark:bg-slate-950 p-4 text-xs font-mono text-slate-700 dark:text-slate-200 border border-indigo-100 dark:border-indigo-900/60 whitespace-pre-wrap">
          {AI_PROMPT}
        </pre>
      </div>

      <div className="space-y-4">
        {EXAMPLES.map((ex) => {
          const code = ex.snippets[lang];
          return (
            <div
              key={ex.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {ex.method}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {ex.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(code);
                    addToast("Code copied", "success");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 cursor-pointer"
                >
                  <Copy size={14} /> Copy
                </button>
              </div>
              <p className="text-xs font-mono text-slate-500 mb-3 truncate">
                {ex.endpoint}
              </p>
              <pre className="rounded-xl bg-slate-950 p-4 text-xs font-mono text-slate-100 overflow-x-auto">
                <code>{code}</code>
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}

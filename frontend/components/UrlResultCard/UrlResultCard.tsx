"use client";

import { useState } from "react";

import "./style.css";

type ShortenedUrl = {
  longUrl: string;
  shortCode: string;
  shortUrl: string;
};

export default function UrlResultCard({ url }: { url: ShortenedUrl }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url.shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Erro ao copiar a URL:", error);
    }
  };

  return (
    <article className="url-result-card">
      <div className="url-result-icon" aria-hidden="true">
        ↗
      </div>

      <div className="url-result-info">
        <a
          className="url-result-short"
          href={url.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {url.shortUrl}
        </a>

        <p className="url-result-original" title={url.longUrl}>
          {url.longUrl}
        </p>
      </div>

      <div className="url-result-actions">
        <button
          type="button"
          className={`url-result-button${copied ? " is-copied" : ""}`}
          onClick={handleCopy}
        >
          {copied ? "✓ Copiado" : "Copiar"}
        </button>
      </div>
    </article>
  );
}

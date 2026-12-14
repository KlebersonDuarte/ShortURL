"use client";

import { useState, useEffect } from "react";

import Navbar from "../components/Navbar/Navbar";
import UrlResultCard from "../components/UrlResultCard/UrlResultCard";
import Footer from "../components/Footer/Footer";

import { shortenUrl } from "../lib/api";

import "./page.css";

  type ShortenedUrl = {
    longUrl: string;
    shortCode: string;
    shortUrl: string;
  };

export default function Home() {


  const [url, setUrl] = useState("");
  const [urls, setUrls] = useState<ShortenedUrl[]>([]);

  // Saving waits for the first load; otherwise the initial empty list overwrites the stored
  // history (React StrictMode runs effects twice in development).
  const [historyLoaded, setHistoryLoaded] = useState(false);

  useEffect(() => {
    const storedUrls = JSON.parse(
      localStorage.getItem("shortenedUrls") || "[]",
    );

    setUrls(storedUrls);
    setHistoryLoaded(true);
  }, []);

  useEffect(() => {
    if (!historyLoaded) return;
    localStorage.setItem("shortenedUrls", JSON.stringify(urls));
  }, [urls, historyLoaded]);

  const handleShortenUrl = async () => {
    try {
      const shortUrl = await shortenUrl(url);
      console.log("URL encurtada:", shortUrl);

      setUrls((prevUrls) => [...prevUrls, shortUrl]);

      setUrl("");
    } catch (error) {
      console.error("Erro ao encurtar a URL:", error);
    }
  };

  return (
    <main className="page">
      <Navbar />

      <section className="hero" id="inicio">
        <div className="hero-content">
          <div className="badge">
            <span>🔗</span>
            Encurte seus links
          </div>

          <h1>
            Links longos.
            <br />
            <span>URLs simples.</span>
          </h1>

          <p className="hero-description">
            Transforme URLs enormes em links curtos, fáceis de compartilhar e
            acompanhar.
          </p>

          <div className="url-card">
            <label htmlFor="url">Cole sua URL</label>

            <div className="input-row">
              <input
                id="url"
                type="text"
                placeholder="https://exemple.com/long-url"
                maxLength={2048}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />

              <button onClick={handleShortenUrl}>Encurtar URL</button>
            </div>
          </div>

          <section className="results-section">
            <div className="results-header">
              <span className="results-count">{urls.length} links</span>
            </div>

            <div className="results-list">
              {urls.map((item) => (
                <UrlResultCard key={item.shortCode} url={item} />
              ))}
            </div>
          </section>
        </div>
      </section>

      <Footer />
    </main>
  );
}

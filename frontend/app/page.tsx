"use client";

import { useState } from "react";


import Navbar from "../components/Navbar";
//import UrlResultCard from "../components/UrlResultCard";
import Footer from "../components/Footer";

import {shortenUrl} from "../lib/api";

export default function Home() {
  
  const [url, setUrl] = useState("");

  const handleShortenUrl = async () =>{
   try {
     const shortUrl = await shortenUrl(url);
     console.log("URL encurtada:", shortUrl);
   } catch (error) {
     console.error("Erro ao encurtar a URL:", error);
   }
  }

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
              <span className="results-count">0 links</span>
            </div>

            <div className="results-list">
              {/* TODO: Renderizar os UrlResultCard aqui */}
            </div>
          </section>
        </div>
      </section>

      <Footer />
    </main>
  );
}

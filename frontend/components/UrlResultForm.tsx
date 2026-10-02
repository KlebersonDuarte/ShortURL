export default function UrlResultCard() {
  return (
    <div className="result-card">
      <div className="result-content">

        <div className="result-original">
          <span className="result-label">
            URL original
          </span>

          <p>
            https://exemplo.com/minha-url-muito-grande
          </p>
        </div>

        <div className="result-short">
          <span className="result-label">
            URL encurtada
          </span>

          <strong>
            shorturl.com/a8F3x
          </strong>
        </div>

      </div>

      <button className="copy-button">
        <span>⧉</span>
        Copiar
      </button>
    </div>
  );
}
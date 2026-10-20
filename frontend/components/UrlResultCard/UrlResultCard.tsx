  type ShortenedUrl = {
    longUrl: string;
    shortCode: string;
    shortUrl: string;
  };

export default function UrlResultCard({ url }: { url: ShortenedUrl }) {
  return (
    <div className="url-result-form">
      <div>
        <span>URL original</span>
        <p>{url.longUrl}</p>
      </div>

      <div>
        <span>URL encurtada</span>
        <a href={url.shortUrl} target="_blank" rel="noopener noreferrer">
          {url.shortUrl}
        </a>
      </div>
    </div>
  );
}
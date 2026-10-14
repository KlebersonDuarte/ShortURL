const NEXT_PUBLIC_URL = process.env.NEXT_PUBLIC_URL;

type ShortenedUrl = {
  longUrl: string;
  shortCode: string;
  shortUrl: string;
};

export async function shortenUrl(longUrl: string): Promise<ShortenedUrl> {
    
    try {
    const response = await fetch(`${NEXT_PUBLIC_URL}/shorten`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ longUrl })
    });

if (!response.ok) {
  throw new Error("Error registering user");
}
    const data = await response.json();
    return data;
}catch (error) {
    console.error('Erro ao encurtar a URL:', error);
    throw error;
}
}
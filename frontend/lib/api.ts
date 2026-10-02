const API_BACK_URL = process.env.API_BACK_URL;

export async function shortenUrl(longUrl: string): Promise<string> {
    
    try {
    const response = await fetch(`${API_BACK_URL}/shorten`, {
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
    return data.shortUrl;
}catch (error) {
    console.error('Erro ao encurtar a URL:', error);
    throw error;
}
}
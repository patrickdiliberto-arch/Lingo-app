// api/chat.js (Questo codice gira sul server di Vercel, nascosto agli utenti)
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  // Qui usiamo process.env (senza VITE_) perché siamo lato server!
  const apiKey = process.env.GEMINI_API_KEY_SECRET; 
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body)
    });
    
    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Errore di comunicazione con Gemini' });
  }
}
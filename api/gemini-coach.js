// api/gemini-coach.js
// Vercel Serverless Function 엔드포인트 (/api/gemini-coach)
// AIza... 키(Google AI Studio)와 AQ... 키(Vertex AI Express)를 모두 자동 지원합니다.

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        return res.status(500).json({
            error: 'Server configuration error: GEMINI_API_KEY is missing.'
        });
    }

    try {
        const model = 'gemini-2.5-flash';
        // AQ.로 시작하는 키는 Vertex AI Express 엔드포인트 사용, AIza 키는 일반 Gemini 엔드포인트 사용
        const geminiUrl = apiKey.startsWith('AQ.')
            ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${apiKey}`
            : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const response = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data?.error?.message || 'Gemini API request failed.',
                details: data
            });
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error('Gemini proxy error:', error);
        return res.status(500).json({
            error: 'Failed to communicate with Gemini API.'
        });
    }
}

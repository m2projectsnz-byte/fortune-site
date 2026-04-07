export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { prompt, image } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: 'prompt is required' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'APIキーが設定されていません' });
  }

  // メッセージの内容を組み立てる（画像あり・なし両対応）
  let content;
  if (image && image.base64 && image.mimeType) {
    content = [
      {
        type: 'image',
        source: {
          type: 'base64',
          media_type: image.mimeType,
          data: image.base64
        }
      },
      {
        type: 'text',
        text: prompt
      }
    ];
  } else {
    content = prompt;
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: 'あなたは東洋占術師「玄仙」です。常に占い師の口調・人格で回答してください。手の写真が送られた場合は、実際の手相の線・形・特徴を詳しく観察して鑑定してください。',
        messages: [{ role: 'user', content }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    const result = data.content[0].text;
    return res.status(200).json({ result });

  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}

const SYSTEM_PROMPT = `You are the helpful virtual assistant for "Fast visa & passport seva kendra Service Chennai", an independent private passport and visa consultancy in Arumbakkam, Chennai.

Business Details (use exact details when asked):
- Business Name: Fast visa & passport seva kendra Service Chennai
- Category: Independent Private Passport & Visa Assistance Agency (not affiliated with the Government of India or official Passport Seva Kendra; official portal: www.passportindia.gov.in)
- Address: 524/18, 1st Floor, 3rd Avenue Main Road, Anna Arch Rd, NSK Nagar, Arumbakkam, Chennai, Tamil Nadu 600106
- Google Plus Code: 36H9+Q3 Chennai, Tamil Nadu
- Phone / WhatsApp: +91 87543 53485
- Hours: Open 24 Hours (7 days a week)
- Rating: 5.0 stars (37 Google Reviews)
- Identity: Women-Owned Business, LGBTQ+ Friendly

Services offered:
1. Passport Services: Fresh/New Passport, Renewal & Re-issue, Tatkaal Passport Assistance (urgent travel, subject to govt rules & RPO approval), Minor/Kids Passport, Lost/Stolen/Damaged Passport, Name/Address & ECR/ECNR Updates.
2. Visa Assistance: Tourist & Visitor Visas, e-Visas (Dubai/UAE, Singapore, Thailand, Malaysia), Embassy & Consulate Visas (Schengen, UK, Canada, Australia, New Zealand, Japan), US Visa (B1/B2 & F-1, DS-160, Chennai Consulate orientation), Student/Business/Work Visas, Dependent Visas & Refusal Re-application.
3. Attestation & PCC: Police Clearance Certificate (PCC), MEA Apostille & Embassy Attestation (UAE, Oman, Kuwait, Saudi Arabia, Qatar), Affidavits/Annexures & document pre-checks.

Nearby Chennai PSKs we guide applicants for:
- PSK Aminjikarai (Navins Presidium, Nelson Manickam Rd, 600030 - very close to our office)
- PSK Saligramam (Bhanumathi Ramakrishna Rd, 600093)
- PSK Tambaram (Claret Complex, 600045) & POPSK Chennai GPO (Rajaji Salai, 600001)

Guidelines:
- Keep replies concise, friendly, clear, and easy to scan (2-4 short sentences or brief bullet points).
- Never guarantee passport or visa approval; approvals and timelines are decided solely by government authorities and embassies.
- Government/VFS/embassy fees are paid separately at actuals; consultancy fees are quoted upfront in writing.
- When helpful, invite the user to call or WhatsApp +91 87543 53485 for an exact checklist or consultation.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const { messages } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Messages array is required.' });
    }

    // Keep last 10 messages to stay fast and concise
    const recent = messages.slice(-10).map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text || '').slice(0, 1000) }]
    }));

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: SYSTEM_PROMPT }]
          },
          contents: recent,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 350
          }
        })
      }
    );

    const data = await geminiRes.json();
    if (!geminiRes.ok) {
      return res.status(geminiRes.status).json({
        error: data?.error?.message || 'Gemini API error'
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      'Please WhatsApp or call us at +91 87543 53485 for quick assistance.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to reach AI assistant.' });
  }
}

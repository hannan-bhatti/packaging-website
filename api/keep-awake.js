// Vercel calls this once a day. Free databases go to sleep after about a week without a visitor.
export default async function handler(_req, res) {
  try {
    const r = await fetch('https://zlicocufmyrzjcjvabhf.supabase.co/rest/v1/rpc/foldline_ping', {
      method: 'POST', headers: { apikey: 'sb_publishable_qasw_cH-vEZ2xu-UxFSSKw_W78v9Wwg', 'Content-Type': 'application/json' }, body: '{}',
    });
    res.status(r.ok ? 200 : 502).json({ awake: r.ok });
  } catch { res.status(502).json({ awake: false }); }
}

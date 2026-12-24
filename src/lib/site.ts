export const SITE = {
  name: 'Foldline',
  // Azentra's public business number. Quote requests open a chat with it.
  whatsapp: '923432513431',
  designer: 'https://azentraconsulting.vercel.app',
  // Public browser key. The database rules only let visitors add a request, never read one.
  supabaseUrl: 'https://zlicocufmyrzjcjvabhf.supabase.co',
  supabaseKey: 'sb_publishable_qasw_cH-vEZ2xu-UxFSSKw_W78v9Wwg',
};
export const NAV = [
  ['Products', '/products/'], ['Factory', '/factory/'], ['Industries', '/industries/'],
] as const;

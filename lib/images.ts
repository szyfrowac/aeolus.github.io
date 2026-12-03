/** next/image only optimises local files and Supabase storage (see next.config).
 * Any other pasted https link is shown as-is. */
export const skipOptimise = (src: string) => !src.startsWith("/") && !/^https:\/\/[a-z0-9-]+\.supabase\.co\//.test(src);

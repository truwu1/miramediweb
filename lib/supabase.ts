
import { createClient } from '@supabase/supabase-js';

// VERCEL / PRODUCTION ENVIRONMENT DETECTION
// Supabase usually provides VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel project settings
const ENV_URL = (import.meta as any).env?.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const ENV_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

// Check if we have valid credentials
const isConfigured = !!(ENV_URL && ENV_KEY && ENV_URL.startsWith('http'));

// --- MOCK STATE MANAGEMENT (Fallback for Demo/Preview) ---
let mockSession: any = null;
const authListeners: ((event: string, session: any) => void)[] = [];

// Try to recover session from local storage for persistence in demo mode
try {
    const stored = localStorage.getItem('mira-mock-session');
    if (stored) mockSession = JSON.parse(stored);
} catch (e) { console.error("Error reading mock session", e); }

const createMockClient = () => {
    console.log("%c MIRA MEDIA: Running in Demo Mode (No Supabase Keys found) ", "background: #E5294C; color: #fff; padding: 4px; border-radius: 4px;");
    
    // Mock Chain Implementation to simulate DB calls without errors
    const mockChain = {
        select: () => mockChain,
        order: () => mockChain,
        insert: () => mockChain,
        update: () => mockChain,
        delete: () => mockChain,
        eq: () => mockChain,
        single: () => mockChain,
        maybeSingle: () => mockChain,
        then: (resolve: (value: any) => void) => resolve({ data: [], error: null })
    };

    return {
        auth: {
            getSession: async () => ({ data: { session: mockSession }, error: null }),
            onAuthStateChange: (callback: (event: string, session: any) => void) => {
                authListeners.push(callback);
                callback(mockSession ? 'SIGNED_IN' : 'SIGNED_OUT', mockSession);
                return { 
                    data: { 
                        subscription: { 
                            unsubscribe: () => {
                                const idx = authListeners.indexOf(callback);
                                if (idx > -1) authListeners.splice(idx, 1);
                            } 
                        } 
                    } 
                };
            },
            signInWithPassword: async ({ email, password }: any) => {
                if (email === 'admin@miramedia.com' && password === 'admin') {
                    const session = {
                        access_token: "mock-token-" + Date.now(),
                        refresh_token: "mock-refresh-" + Date.now(),
                        expires_in: 3600,
                        token_type: "bearer",
                        user: { 
                            id: 'admin-id', 
                            email, 
                            role: 'authenticated', 
                            aud: "authenticated", 
                            created_at: new Date().toISOString() 
                        } 
                    };
                    
                    mockSession = session;
                    localStorage.setItem('mira-mock-session', JSON.stringify(session));
                    authListeners.forEach(cb => cb('SIGNED_IN', session));
                    return { data: { session, user: session.user }, error: null };
                }
                return { data: { session: null, user: null }, error: { message: 'Credenciales inválidas (Demo: admin@miramedia.com / admin)' } };
            },
            signOut: async () => {
                mockSession = null;
                localStorage.removeItem('mira-mock-session');
                authListeners.forEach(cb => cb('SIGNED_OUT', null));
                return { error: null };
            },
        },
        from: (table: string) => mockChain,
        storage: {
            from: (bucket: string) => ({
                upload: async () => ({ data: { path: "mock-path" }, error: null }),
                getPublicUrl: (path: string) => ({ data: { publicUrl: `https://placehold.co/600x400?text=${path}` } })
            })
        }
    } as unknown as ReturnType<typeof createClient>;
};

// Initialize Client based on Environment
export const supabase = isConfigured 
    ? createClient(ENV_URL, ENV_KEY) 
    : createMockClient();

// Helper to handle uploads in both environments
export const uploadFile = async (file: File, bucket: string = 'images'): Promise<string | null> => {
  if (!isConfigured) {
      // Create local object URL for demo preview
      return URL.createObjectURL(file);
  }
  
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading file:', error);
    return null;
  }
};

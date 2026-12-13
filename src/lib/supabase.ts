/**
 * Configuração pronta para conexão com o Supabase.
 * Quando as variáveis EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY
 * estiverem definidas no .env, o app poderá sincronizar em tempo real com o banco
 * definido em supabase/schema.sql.
 */

export const SUPABASE_CONFIG = {
  url: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

export const isSupabaseConfigured = Boolean(
  SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey
);

import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Placeholders keep the app from crashing at startup when the env vars are missing; requests then fail with a readable error.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://missing-config.invalid';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'missing-config';

export const supabase = createClient(url, anonKey, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

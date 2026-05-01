import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://rtbrjoqknzkxqlgunfbb.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ0YnJqb3FrbnpreHFsZ3VuZmJiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2NTA2NTYsImV4cCI6MjA5MzIyNjY1Nn0.e2T6Fc3jplD2E0fkfuvJkz3G0ZRi6bUbNaabxbJFgRY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
  }
});

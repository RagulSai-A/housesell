
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://iamtkqmpxsfozxuoueui.supabase.co';
const supabaseAnonKey = 'sb_publishable_646_Kqwu9X-ptlByOl89Dw_-12eLFle';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

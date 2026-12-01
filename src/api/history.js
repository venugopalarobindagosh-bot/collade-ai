import { supabase } from './supabaseClient';
import { getCurrentUser } from '@/lib/auth';

/**
 * Save a chat or result to Supabase
 */
export async function saveChatToHistory({ tool_name, title, messages }) {
  try {
    const me = await getCurrentUser();
    if (!me?.id) return null; // User not logged in

    const { data, error } = await supabase
      .from('chat_history')
      .insert([
        {
          user_id: me.id,
          tool_name,
          title,
          messages,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (err) {
    console.error('[History] Failed to save chat:', err);
    return null;
  }
}

/**
 * Fetch past chats for the current user (optionally filtered by tool)
 */
export async function getChatHistory(tool_name = null) {
  try {
    const me = await getCurrentUser();
    if (!me?.id) return [];

    let query = supabase
      .from('chat_history')
      .select('*')
      .eq('user_id', me.id)
      .order('created_at', { ascending: false });

    if (tool_name) {
      query = query.eq('tool_name', tool_name);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('[History] Failed to load history:', err);
    return [];
  }
}

/**
 * Delete a specific chat from history
 */
export async function deleteChatFromHistory(id) {
  try {
    const { error } = await supabase
      .from('chat_history')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (err) {
    console.error('[History] Failed to delete chat:', err);
    return false;
  }
}
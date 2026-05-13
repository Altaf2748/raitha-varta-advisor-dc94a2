
-- Add edited_at column to messages
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS edited_at timestamptz;

-- Allow sender to update their own message content
DROP POLICY IF EXISTS "Sender edits own message" ON public.messages;
CREATE POLICY "Sender edits own message"
ON public.messages FOR UPDATE
USING (auth.uid() = sender_id)
WITH CHECK (auth.uid() = sender_id);

-- Allow sender to delete their own message
DROP POLICY IF EXISTS "Sender deletes own message" ON public.messages;
CREATE POLICY "Sender deletes own message"
ON public.messages FOR DELETE
USING (auth.uid() = sender_id);

-- Reactions table
CREATE TABLE IF NOT EXISTS public.message_reactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL,
  user_id uuid NOT NULL,
  emoji text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (message_id, user_id, emoji)
);

CREATE INDEX IF NOT EXISTS idx_message_reactions_message ON public.message_reactions(message_id);

ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Participants view reactions" ON public.message_reactions;
CREATE POLICY "Participants view reactions"
ON public.message_reactions FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.messages m
    WHERE m.id = message_id
      AND public.is_conversation_participant(m.conversation_id, auth.uid())
  )
);

DROP POLICY IF EXISTS "Users add own reactions" ON public.message_reactions;
CREATE POLICY "Users add own reactions"
ON public.message_reactions FOR INSERT
WITH CHECK (
  auth.uid() = user_id AND EXISTS (
    SELECT 1 FROM public.messages m
    WHERE m.id = message_id
      AND public.is_conversation_participant(m.conversation_id, auth.uid())
  )
);

DROP POLICY IF EXISTS "Users remove own reactions" ON public.message_reactions;
CREATE POLICY "Users remove own reactions"
ON public.message_reactions FOR DELETE
USING (auth.uid() = user_id);

-- Realtime
ALTER TABLE public.message_reactions REPLICA IDENTITY FULL;
DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.message_reactions;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

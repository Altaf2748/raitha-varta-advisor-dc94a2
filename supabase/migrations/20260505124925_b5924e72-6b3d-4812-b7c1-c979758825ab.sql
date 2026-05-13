-- Enable RLS on realtime.messages (channel access control)
ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

-- Only conversation participants may join a channel whose topic is the conversation id.
-- Other channel topics (post_likes, comments, etc.) remain accessible to authenticated users.
CREATE POLICY "Authenticated can read realtime"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  -- if topic looks like a uuid, must be a participant of that conversation
  CASE
    WHEN realtime.topic() ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      THEN public.is_conversation_participant(realtime.topic()::uuid, auth.uid())
    ELSE true
  END
);

CREATE POLICY "Authenticated can send realtime"
ON realtime.messages
FOR INSERT
TO authenticated
WITH CHECK (
  CASE
    WHEN realtime.topic() ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      THEN public.is_conversation_participant(realtime.topic()::uuid, auth.uid())
    ELSE true
  END
);
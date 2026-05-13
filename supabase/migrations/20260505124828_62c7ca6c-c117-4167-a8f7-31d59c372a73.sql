-- 1. Avatars: allow users to delete their own avatar
CREATE POLICY "Users delete own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

-- 2. Post images: allow users to update their own post images
CREATE POLICY "Users update own post images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'post-images' AND (auth.uid())::text = (storage.foldername(name))[1]);

-- 3. Public buckets: drop broad SELECT policies that allow listing.
-- Public buckets still serve files via the public CDN URL without these policies.
DROP POLICY IF EXISTS "Avatar images publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Post images publicly accessible" ON storage.objects;

-- 4. Lock down SECURITY DEFINER functions
REVOKE ALL ON FUNCTION public.is_conversation_participant(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.bump_conversation_on_message() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- get_or_create_conversation must remain callable by signed-in users (used from the app)
REVOKE ALL ON FUNCTION public.get_or_create_conversation(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_or_create_conversation(uuid) TO authenticated;
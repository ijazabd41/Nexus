-- Ensure every workspace member can use public channels (e.g. #general) for chat/calls.
-- Fixes members who were in workspace_members but missing from channel_members.

-- Backfill: add missing channel_members rows for all public channels
INSERT INTO public.channel_members (channel_id, user_id)
SELECT DISTINCT c.id, wm.user_id
FROM public.workspace_members wm
JOIN public.channels c
  ON c.workspace_id = wm.workspace_id
 AND c.is_private = false
ON CONFLICT (channel_id, user_id) DO NOTHING;

-- Keep DB consistent when new rows are inserted into workspace_members only
CREATE OR REPLACE FUNCTION public.sync_workspace_member_to_public_channels()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.channel_members (channel_id, user_id)
  SELECT c.id, NEW.user_id
  FROM public.channels c
  WHERE c.workspace_id = NEW.workspace_id
    AND c.is_private = false
  ON CONFLICT (channel_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_workspace_member_public_channels ON public.workspace_members;
CREATE TRIGGER trg_sync_workspace_member_public_channels
AFTER INSERT ON public.workspace_members
FOR EACH ROW
EXECUTE FUNCTION public.sync_workspace_member_to_public_channels();

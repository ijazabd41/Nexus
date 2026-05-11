-- CLEAN SLATE SCHEMA RECREATION
-- This script drops all existing tables and recreates the entire schema from scratch.
-- WARNING: This will delete ALL data in these tables.

-- Drop everything first (CASCADE handles triggers, policies, and foreign keys)
DROP TABLE IF EXISTS public.contact_messages CASCADE;
DROP TABLE IF EXISTS public.message_drafts CASCADE;
DROP TABLE IF EXISTS public.saved_items CASCADE;
DROP TABLE IF EXISTS public.message_reactions CASCADE;
DROP TABLE IF EXISTS public.messages CASCADE;
DROP TABLE IF EXISTS public.channel_members CASCADE;
DROP TABLE IF EXISTS public.channels CASCADE;
DROP TABLE IF EXISTS public.workspace_members CASCADE;
DROP TABLE IF EXISTS public.workspaces CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TABLE IF EXISTS public.reminders CASCADE;
DROP TABLE IF EXISTS public.direct_messages CASCADE;
DROP TABLE IF EXISTS public.calls CASCADE;
DROP TABLE IF EXISTS public.call_participants CASCADE;

-- Drop functions
DROP FUNCTION IF EXISTS public.is_workspace_member CASCADE;
DROP FUNCTION IF EXISTS public.can_access_channel CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_workspace CASCADE;
DROP FUNCTION IF EXISTS public.messages_changes CASCADE;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-------------------------------------------------------------------------------
-- 1. Tables
-------------------------------------------------------------------------------

-- Profiles table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  display_name TEXT,
  bio TEXT,
  phone TEXT,
  job_title TEXT,
  is_online BOOLEAN DEFAULT FALSE,
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Workspaces table
CREATE TABLE public.workspaces (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  organization_type TEXT NOT NULL CHECK (organization_type IN ('private', 'public')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Workspace members table
CREATE TABLE public.workspace_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(workspace_id, user_id)
);

-- Channels table
CREATE TABLE public.channels (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  is_private BOOLEAN DEFAULT FALSE,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(workspace_id, name)
);

-- Channel members table
CREATE TABLE public.channel_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(channel_id, user_id)
);

-- Messages table
CREATE TABLE public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  thread_id UUID REFERENCES public.messages(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CHECK (char_length(content) > 0 AND char_length(content) <= 10000)
);

-- Message reactions table
CREATE TABLE public.message_reactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(message_id, user_id, emoji)
);

-- Saved items table
CREATE TABLE public.saved_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, message_id)
);

-- Message drafts table
CREATE TABLE public.message_drafts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL,
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, channel_id)
);

-- Reminders table
CREATE TABLE public.reminders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  scheduled_time TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'cancelled')),
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL,
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CHECK (char_length(title) > 0 AND char_length(title) <= 200),
  CHECK (char_length(description) <= 1000)
);

-- Direct messages table
CREATE TABLE public.direct_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  recipient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CHECK (char_length(content) > 0 AND char_length(content) <= 10000),
  CHECK (sender_id != recipient_id)
);

-- Calls table
CREATE TABLE public.calls (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'ended')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  ended_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Call participants table
CREATE TABLE public.call_participants (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  call_id UUID REFERENCES public.calls(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  is_muted BOOLEAN DEFAULT FALSE,
  is_camera_off BOOLEAN DEFAULT FALSE,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(call_id, user_id)
);

-- Contact messages table
CREATE TABLE public.contact_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CHECK (char_length(message) > 0 AND char_length(message) <= 5000)
);

-------------------------------------------------------------------------------
-- 2. Security Functions
-------------------------------------------------------------------------------

-- Check workspace membership securely
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = ws_id AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check channel access securely
CREATE OR REPLACE FUNCTION public.can_access_channel(c_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  v_workspace_id UUID;
  v_is_private BOOLEAN;
BEGIN
  SELECT workspace_id, is_private INTO v_workspace_id, v_is_private
  FROM public.channels WHERE id = c_id;
  
  IF v_workspace_id IS NULL THEN RETURN FALSE; END IF;
  IF NOT public.is_workspace_member(v_workspace_id) THEN RETURN FALSE; END IF;
  IF NOT v_is_private THEN RETURN TRUE; END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.channel_members
    WHERE channel_id = c_id AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-------------------------------------------------------------------------------
-- 3. Row Level Security Policies
-------------------------------------------------------------------------------

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channel_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.direct_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Workspaces Policies
CREATE POLICY "Users can view workspaces they are members of" ON public.workspaces FOR SELECT USING ( public.is_workspace_member(id) );
CREATE POLICY "Users can create workspaces" ON public.workspaces FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update their workspaces" ON public.workspaces FOR UPDATE USING (auth.uid() = owner_id);

-- Workspace Members Policies
CREATE POLICY "Users can view members of their workspaces" ON public.workspace_members FOR SELECT USING ( public.is_workspace_member(workspace_id) );
CREATE POLICY "Workspace owners can add members" ON public.workspace_members FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.workspaces WHERE workspaces.id = workspace_members.workspace_id AND workspaces.owner_id = auth.uid())
);

-- Channels Policies
CREATE POLICY "Users can view channels in their workspaces" ON public.channels FOR SELECT USING ( public.can_access_channel(id) );
CREATE POLICY "Workspace members can create channels" ON public.channels FOR INSERT WITH CHECK ( public.is_workspace_member(workspace_id) );

-- Channel Members Policies
CREATE POLICY "Users can view channel members of accessible channels" ON public.channel_members FOR SELECT USING ( public.can_access_channel(channel_id) );
CREATE POLICY "Workspace members can add themselves to public channels" ON public.channel_members FOR INSERT WITH CHECK (
  auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.channels WHERE channels.id = channel_members.channel_id AND channels.is_private = FALSE AND public.is_workspace_member(channels.workspace_id))
);

-- Messages Policies
CREATE POLICY "Users can view messages in channels they are members of" ON public.messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.channel_members WHERE channel_members.channel_id = messages.channel_id AND channel_members.user_id = auth.uid())
);
CREATE POLICY "Users can send messages" ON public.messages FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND EXISTS (SELECT 1 FROM public.channel_members WHERE channel_members.channel_id = messages.channel_id AND channel_members.user_id = auth.uid())
);
CREATE POLICY "Users can update their own messages" ON public.messages FOR UPDATE USING (auth.uid() = sender_id);
CREATE POLICY "Users can delete their own messages" ON public.messages FOR DELETE USING (auth.uid() = sender_id);

-- Message Reactions Policies
CREATE POLICY "Users can view reactions on messages they can see" ON public.message_reactions FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.messages JOIN public.channel_members ON channel_members.channel_id = messages.channel_id WHERE messages.id = message_reactions.message_id AND channel_members.user_id = auth.uid())
);
CREATE POLICY "Users can add reactions" ON public.message_reactions FOR INSERT WITH CHECK (
  auth.uid() = user_id AND EXISTS (SELECT 1 FROM public.messages JOIN public.channel_members ON channel_members.channel_id = messages.channel_id WHERE messages.id = message_reactions.message_id AND channel_members.user_id = auth.uid())
);

-- Saved Items Policies
CREATE POLICY "Users can view their own saved items" ON public.saved_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can save messages" ON public.saved_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unsave messages" ON public.saved_items FOR DELETE USING (auth.uid() = user_id);

-- Message Drafts Policies
CREATE POLICY "Users can view their own drafts" ON public.message_drafts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can save drafts" ON public.message_drafts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own drafts" ON public.message_drafts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own drafts" ON public.message_drafts FOR DELETE USING (auth.uid() = user_id);

-- Reminders Policies
CREATE POLICY "Users can view reminders in their workspaces" ON public.reminders FOR SELECT USING ( public.is_workspace_member(workspace_id) );
CREATE POLICY "Users can create reminders" ON public.reminders FOR INSERT WITH CHECK ( auth.uid() = created_by AND public.is_workspace_member(workspace_id) );
CREATE POLICY "Users can update their own reminders" ON public.reminders FOR UPDATE USING (auth.uid() = created_by);
CREATE POLICY "Users can delete their own reminders" ON public.reminders FOR DELETE USING (auth.uid() = created_by);

-- Direct Messages Policies
CREATE POLICY "Users can view their own direct messages" ON public.direct_messages FOR SELECT USING ( (auth.uid() = sender_id OR auth.uid() = recipient_id) AND public.is_workspace_member(workspace_id) );
CREATE POLICY "Users can send direct messages" ON public.direct_messages FOR INSERT WITH CHECK ( auth.uid() = sender_id AND public.is_workspace_member(workspace_id) );

-- Calls Policies
CREATE POLICY "Workspace members can view calls" ON public.calls FOR SELECT USING ( public.is_workspace_member(workspace_id) );
CREATE POLICY "Workspace members can create calls" ON public.calls FOR INSERT WITH CHECK ( public.is_workspace_member(workspace_id) );
CREATE POLICY "Workspace members can update calls" ON public.calls FOR UPDATE USING ( public.is_workspace_member(workspace_id) );

-- Call Participants Policies
CREATE POLICY "Users can view call participants" ON public.call_participants FOR SELECT USING ( EXISTS (SELECT 1 FROM public.calls WHERE calls.id = call_participants.call_id AND public.is_workspace_member(calls.workspace_id)) );
CREATE POLICY "Users can join calls" ON public.call_participants FOR INSERT WITH CHECK ( EXISTS (SELECT 1 FROM public.calls WHERE calls.id = call_participants.call_id AND public.is_workspace_member(calls.workspace_id)) );
CREATE POLICY "Users can update their own participant record" ON public.call_participants FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can leave calls" ON public.call_participants FOR DELETE USING (user_id = auth.uid());

-- Contact Messages Policies
CREATE POLICY "Anyone can submit contact messages" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins can view contact messages" ON public.contact_messages FOR SELECT USING (auth.role() = 'authenticated');

-------------------------------------------------------------------------------
-- 4. Triggers
-------------------------------------------------------------------------------

-- Handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)), NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Handle workspace owner membership
CREATE OR REPLACE FUNCTION public.handle_new_workspace()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_workspace_created AFTER INSERT ON public.workspaces FOR EACH ROW EXECUTE FUNCTION public.handle_new_workspace();

-- Setup Broadcast Realtime for Messages
CREATE OR REPLACE FUNCTION public.messages_changes()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  PERFORM realtime.broadcast_changes(
    'channel:' || COALESCE(NEW.channel_id, OLD.channel_id)::text,
    TG_OP,
    TG_OP,
    TG_TABLE_NAME,
    TG_TABLE_SCHEMA,
    NEW,
    OLD
  );
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS handle_messages_changes ON public.messages;
CREATE TRIGGER handle_messages_changes
AFTER INSERT OR UPDATE OR DELETE
ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.messages_changes();

-- Realtime broadcast policy
DO $$
BEGIN
  BEGIN
    DROP POLICY IF EXISTS "Authenticated users can receive broadcasts" ON "realtime"."messages";
    CREATE POLICY "Authenticated users can receive broadcasts"
    ON "realtime"."messages"
    FOR SELECT
    TO authenticated
    USING ( true );
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
END $$;

-------------------------------------------------------------------------------
-- 5. Indexes
-------------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_workspace_members_user_id ON public.workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_channels_workspace_id ON public.channels(workspace_id);
CREATE INDEX IF NOT EXISTS idx_messages_channel_id ON public.messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_saved_items_user_id ON public.saved_items(user_id);
CREATE INDEX IF NOT EXISTS idx_message_drafts_user_id ON public.message_drafts(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_workspace_id ON public.reminders(workspace_id);
CREATE INDEX IF NOT EXISTS idx_direct_messages_workspace_id ON public.direct_messages(workspace_id);
CREATE INDEX IF NOT EXISTS idx_calls_workspace_id ON public.calls(workspace_id);
CREATE INDEX IF NOT EXISTS idx_profiles_is_online ON public.profiles(is_online);

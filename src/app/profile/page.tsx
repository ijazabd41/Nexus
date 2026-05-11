'use client';

import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { getCurrentUserProfile, updateProfile, uploadProfileImage } from '@/app/actions/profiles';
import Link from 'next/link';
import toast from 'react-hot-toast';

type ProfileRow = {
  username: string;
  email: string;
  display_name: string | null;
  bio: string | null;
  phone: string | null;
  job_title: string | null;
  avatar_url: string | null;
};

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    display_name: '',
    bio: '',
    phone: '',
    job_title: '',
    avatar_url: '',
  });

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push('/login');
      return;
    }

    const result = await getCurrentUserProfile(session.access_token);

    if (result.error) {
      if (result.error === 'Not authenticated') {
        router.push('/login');
        return;
      }
      setError(result.error);
    } else if (result.data) {
      setProfile(result.data as ProfileRow);
      setFormData({
        username: result.data.username || '',
        display_name: result.data.display_name || '',
        bio: result.data.bio || '',
        phone: result.data.phone || '',
        job_title: result.data.job_title || '',
        avatar_url: result.data.avatar_url || '',
      });
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    setAvatarBroken(false);
  }, [imagePreview, profile?.avatar_url, formData.avatar_url]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push('/login');
      return;
    }

    const result = await updateProfile(session.access_token, {
      username: formData.username,
      display_name: formData.display_name,
      bio: formData.bio,
      phone: formData.phone,
      job_title: formData.job_title,
      avatar_url: formData.avatar_url,
    });

    if (result.error) {
      setError(result.error);
      toast.error(result.error);
    } else {
      setProfile(result.data as ProfileRow);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
      window.location.reload();
    }

    setSaving(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    setUploadingImage(true);
    setError('');

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push('/login');
      return;
    }

    const arrayBuffer = await file.arrayBuffer();

    const result = await uploadProfileImage(session.access_token, {
      name: file.name,
      type: file.type,
      size: file.size,
      arrayBuffer: arrayBuffer,
    });

    if (result.error) {
      setError(result.error);
      toast.error(result.error);
      setImagePreview(null);
    } else {
      setFormData({ ...formData, avatar_url: result.data?.url || '' });
      if (result.data?.profile) {
        setProfile(result.data.profile as ProfileRow);
      }
      toast.success('Profile image uploaded successfully!');
    }

    setUploadingImage(false);
    e.target.value = '';
  };

  const displayInitials = () => {
    const dn = (isEditing ? formData.display_name : profile?.display_name) || '';
    const un = (isEditing ? formData.username : profile?.username) || '';
    const em = profile?.email || '';
    if (dn.trim()) return dn.trim().charAt(0).toUpperCase();
    if (un.trim()) return un.trim().charAt(0).toUpperCase();
    if (em) return em.charAt(0).toUpperCase();
    return 'U';
  };

  const headlineName =
    (isEditing ? formData.display_name : profile?.display_name)?.trim() ||
    profile?.username ||
    'Your profile';

  const sublineUsername = isEditing ? formData.username : profile?.username;
  const subline =
    sublineUsername?.trim() ? `@${sublineUsername.trim()}` : profile?.email || '';

  const avatarSrc = imagePreview || formData.avatar_url || profile?.avatar_url || null;
  const showPhoto = !!avatarSrc && !avatarBroken;

  const resetForm = () => {
    setIsEditing(false);
    setImagePreview(null);
    setFormData({
      username: profile?.username || '',
      display_name: profile?.display_name || '',
      bio: profile?.bio || '',
      phone: profile?.phone || '',
      job_title: profile?.job_title || '',
      avatar_url: profile?.avatar_url || '',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E5E9F0] relative overflow-hidden">
        <div className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none opacity-60">
          <svg className="absolute bottom-0 w-full h-full" viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path fill="#3A506B" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,133.3C672,139,768,181,864,181.3C960,181,1056,139,1152,122.7C1248,107,1344,117,1392,122.7L1440,128L1440,320L0,320Z" />
          </svg>
        </div>
        <nav className="bg-[#4A0808] border-b border-[#3A506B]/30 px-4 sm:px-6 md:px-8 py-4 relative z-10">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="h-8 w-40 bg-white/10 rounded animate-pulse" />
            <div className="h-4 w-32 bg-white/10 rounded animate-pulse" />
          </div>
        </nav>
        <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10 relative z-10">
          <div className="bg-white/80 backdrop-blur rounded-2xl border border-[#D9D9D9] shadow-xl p-8 space-y-6 animate-pulse">
            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <div className="w-28 h-28 rounded-full bg-[#E5E9F0]" />
              <div className="flex-1 space-y-3 w-full">
                <div className="h-6 bg-[#E5E9F0] rounded w-2/3" />
                <div className="h-4 bg-[#E5E9F0] rounded w-1/3" />
              </div>
            </div>
            <div className="h-12 bg-[#E5E9F0] rounded-xl" />
            <div className="h-12 bg-[#E5E9F0] rounded-xl" />
            <div className="h-24 bg-[#E5E9F0] rounded-xl" />
          </div>
        </main>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="min-h-screen bg-[#E5E9F0] flex flex-col">
        <nav className="bg-[#4A0808] border-b border-[#3A506B]/30 px-4 py-4">
          <Link href="/" className="text-xl font-bold text-white inline-flex items-center gap-2">
            NEXUS
            <span className="text-xs font-normal text-[#E5E9F0]">by RAS</span>
          </Link>
        </nav>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl border border-[#D9D9D9] shadow-lg max-w-md w-full p-8 text-center">
            <p className="text-red-700 mb-6">{error}</p>
            <Link
              href="/homepage"
              className="inline-flex items-center justify-center w-full bg-[#4A0808] hover:bg-[#3A506B] text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E5E9F0] relative overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none">
        <svg
          className="absolute bottom-0 w-full h-full"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            fill="#3A506B"
            fillOpacity="1"
            d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,133.3C672,139,768,181,864,181.3C960,181,1056,139,1152,122.7C1248,107,1344,117,1392,122.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
          <path
            fill="#1C2143"
            fillOpacity="0.8"
            d="M0,224L48,213.3C96,203,192,181,288,181.3C384,181,480,203,576,213.3C672,224,768,224,864,208C960,192,1056,160,1152,154.7C1248,149,1344,171,1392,181.3L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
          />
        </svg>
      </div>

      <nav className="bg-[#4A0808] border-b border-[#3A506B]/30 px-4 sm:px-6 md:px-8 py-4 relative z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link href="/" className="text-xl sm:text-2xl font-bold flex items-center gap-2 shrink-0">
            <span className="text-white">NEXUS</span>
            <span className="text-xs sm:text-sm font-normal text-[#E5E9F0]">by RAS</span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-5 text-xs sm:text-sm">
            <Link
              href="/homepage"
              className="text-[#E5E9F0] hover:text-white transition-colors whitespace-nowrap"
            >
              Dashboard
            </Link>
            <span className="text-white font-semibold border-b border-white pb-0.5 whitespace-nowrap">
              Profile
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-[#E5E9F0] hover:text-white transition-colors whitespace-nowrap"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 md:px-8 py-8 sm:py-12 relative z-10">
        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#4A0808] tracking-tight">Your profile</h1>
          <p className="mt-2 text-sm sm:text-base text-[#3A506B]">
            Manage how you appear across workspaces and calls.
          </p>
        </header>

        <div className="bg-white/95 backdrop-blur rounded-2xl border border-[#D9D9D9] shadow-xl overflow-hidden">
          <div className="h-24 sm:h-28 bg-gradient-to-r from-[#4A0808] via-[#5c0c0c] to-[#3A506B]" aria-hidden />

          <div className="px-6 sm:px-8 pb-8 -mt-14 sm:-mt-16">
            <div className="flex flex-col sm:flex-row sm:items-end gap-6 sm:justify-between">
              <div className="flex flex-col sm:flex-row sm:items-end gap-5">
                <div className="relative shrink-0">
                  <div
                    className={`w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-[#4A0808] to-[#3A506B] text-white flex items-center justify-center text-3xl sm:text-4xl font-bold shadow-xl ring-4 ring-white overflow-hidden ${
                      uploadingImage ? 'opacity-90' : ''
                    }`}
                  >
                    {showPhoto ? (
                      <img
                        src={avatarSrc!}
                        alt=""
                        className="w-full h-full object-cover"
                        onError={() => setAvatarBroken(true)}
                      />
                    ) : (
                      displayInitials()
                    )}
                  </div>
                  {uploadingImage && (
                    <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-center justify-center ring-4 ring-white">
                      <div className="h-9 w-9 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <div className="pb-1 min-w-0">
                  <h2 className="text-xl sm:text-2xl font-bold text-[#1C2143] truncate">{headlineName}</h2>
                  {subline && <p className="text-sm text-[#3A506B] truncate mt-0.5">{subline}</p>}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 sm:justify-end shrink-0">
                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="bg-[#4A0808] hover:bg-[#3A506B] text-white px-5 py-2.5 rounded-lg font-semibold text-sm shadow-md transition-all hover:scale-[1.02]"
                  >
                    Edit profile
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="border-2 border-[#3A506B] text-[#1C2143] px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-[#E5E9F0] transition-colors"
                      disabled={saving}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="bg-[#4A0808] hover:bg-[#3A506B] text-white px-5 py-2.5 rounded-lg font-semibold text-sm shadow-md transition-all disabled:opacity-60"
                      disabled={saving}
                    >
                      {saving ? 'Saving…' : 'Save changes'}
                    </button>
                  </>
                )}
              </div>
            </div>

            {error && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl text-sm">
                {error}
              </div>
            )}

            {isEditing && (
              <div className="mt-8 p-4 rounded-xl bg-[#F0F3F8] border border-[#D9D9D9]/80">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#3A506B] mb-3">Photo</p>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <span className="bg-white border border-[#D9D9D9] text-[#1C2143] px-4 py-2 rounded-lg text-sm font-medium shadow-sm hover:border-[#3A506B] transition-colors">
                    Choose image
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                    className="sr-only"
                  />
                </label>
                <p className="text-xs text-[#3A506B] mt-2">JPEG, PNG, GIF, or WebP · max 5MB</p>
                {profile?.avatar_url && (
                  <a
                    href={profile.avatar_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#4A0808] hover:underline mt-2 inline-block"
                  >
                    Open current image
                  </a>
                )}
              </div>
            )}

            <div className="mt-10 space-y-10">
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3A506B] mb-4">Account</h3>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Username"
                    isEditing={isEditing}
                    edit={
                      <input
                        type="text"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-[#D9D9D9] bg-white text-[#1C2143] focus:outline-none focus:ring-2 focus:ring-[#4A0808]/30 focus:border-[#4A0808]"
                        required
                      />
                    }
                    view={<p className="text-[#1C2143] font-medium">{profile?.username || '—'}</p>}
                  />
                  <Field
                    label="Email"
                    hint="Sign-in email · read only"
                    isEditing={isEditing}
                    edit={<p className="text-[#3A506B] text-sm py-3">{profile?.email || '—'}</p>}
                    view={<p className="text-[#1C2143]">{profile?.email || '—'}</p>}
                  />
                </div>
              </section>

              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3A506B] mb-4">About you</h3>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="Display name"
                    className="sm:col-span-2"
                    isEditing={isEditing}
                    edit={
                      <input
                        type="text"
                        value={formData.display_name}
                        onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-[#D9D9D9] bg-white text-[#1C2143] focus:outline-none focus:ring-2 focus:ring-[#4A0808]/30 focus:border-[#4A0808]"
                        placeholder="How your name appears to others"
                      />
                    }
                    view={
                      <p className="text-[#1C2143] font-medium">
                        {profile?.display_name?.trim() || <span className="text-[#3A506B] font-normal">Not set</span>}
                      </p>
                    }
                  />
                  <Field
                    label="Job title"
                    isEditing={isEditing}
                    edit={
                      <input
                        type="text"
                        value={formData.job_title}
                        onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-[#D9D9D9] bg-white text-[#1C2143] focus:outline-none focus:ring-2 focus:ring-[#4A0808]/30 focus:border-[#4A0808]"
                        placeholder="e.g. Product designer"
                      />
                    }
                    view={<p className="text-[#1C2143]">{profile?.job_title || <Muted>Not set</Muted>}</p>}
                  />
                  <Field
                    label="Bio"
                    className="sm:col-span-2"
                    isEditing={isEditing}
                    edit={
                      <textarea
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-[#D9D9D9] bg-white text-[#1C2143] focus:outline-none focus:ring-2 focus:ring-[#4A0808]/30 focus:border-[#4A0808] min-h-[120px] resize-y"
                        placeholder="A short introduction…"
                      />
                    }
                    view={
                      <p className="text-[#1C2143] whitespace-pre-wrap leading-relaxed">
                        {profile?.bio?.trim() || <Muted>No bio yet</Muted>}
                      </p>
                    }
                  />
                </div>
              </section>

              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#3A506B] mb-4">Contact</h3>
                <Field
                  label="Phone"
                  isEditing={isEditing}
                  edit={
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#D9D9D9] bg-white text-[#1C2143] focus:outline-none focus:ring-2 focus:ring-[#4A0808]/30 focus:border-[#4A0808] sm:max-w-md"
                      placeholder="+1 (555) 123-4567"
                    />
                  }
                  view={<p className="text-[#1C2143]">{profile?.phone || <Muted>Not set</Muted>}</p>}
                />
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-[#3A506B]">{children}</span>;
}

function Field({
  label,
  hint,
  isEditing,
  edit,
  view,
  className = '',
}: {
  label: string;
  hint?: string;
  isEditing: boolean;
  edit: ReactNode;
  view: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-[#1C2143] mb-1.5">{label}</label>
      {hint && <p className="text-xs text-[#3A506B] mb-2">{hint}</p>}
      <div className="rounded-xl bg-[#F8F9FC] border border-[#E5E9F0] px-4 py-3 min-h-[3rem] flex items-start">
        {isEditing ? edit : view}
      </div>
    </div>
  );
}

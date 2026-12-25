import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  ExternalLink,
  ImagePlus,
  Link2,
  Loader2,
  LogOut,
  Pencil,
  PlusCircle,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  BRAND,
  FORM_CATEGORIES,
  FORM_FUNDING_TYPES,
  FORM_LEVELS,
  OPPORTUNITY_COLUMNS,
  STORAGE_BUCKET,
  SUPABASE_TABLE,
} from '../lib/constants';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import {
  formatDateForInput,
  getDeadlineInfo,
  isValidHttpUrl,
} from '../utils/formatters';
import { CategoryBadge, DeadlineBadge, FundingBadge } from '../components/Badge';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const INITIAL_FORM = {
  title: '',
  image_url: '',
  category: 'Scholarship',
  level: 'Undergraduate',
  funding_type: 'Fully Funded',
  country: '',
  deadline: '',
  description: '',
  apply_url: '',
};

export default function AdminDashboardPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const fileInputRef = useRef(null);

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Form state
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState('');

  // Table filter state
  const [tableSearch, setTableSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const fetchOpportunities = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setFetchError('');

    try {
      const { data, error } = await supabase
        .from(SUPABASE_TABLE)
        .select(OPPORTUNITY_COLUMNS)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOpportunities(data ?? []);
    } catch (err) {
      setFetchError(err?.message || 'Failed to fetch opportunities.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  // Revoke object URLs on change/unmount
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'image_url') {
      if (selectedFile) {
        if (previewUrl && previewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
      setPreviewUrl(value);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (PNG, JPG, WebP, or GIF).');
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFormError('Image size must be 5 MB or smaller.');
      return;
    }

    setFormError('');
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearImageSelection = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl('');
    setFormData((prev) => ({ ...prev, image_url: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetForm = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setFormData(INITIAL_FORM);
    setEditingId(null);
    setSelectedFile(null);
    setPreviewUrl('');
    setShowUrlInput(false);
    setFormError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleEdit = (item) => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setEditingId(item.id);
    setSelectedFile(null);
    setPreviewUrl(item.image_url || '');
    setFormError('');
    setShowUrlInput(false);
    setFormData({
      title: item.title || '',
      image_url: item.image_url || '',
      category: item.category || 'Scholarship',
      level: item.level || 'Undergraduate',
      funding_type: item.funding_type || 'Fully Funded',
      country: item.country || '',
      deadline: formatDateForInput(item.deadline),
      description: item.description || '',
      apply_url: item.apply_url || '',
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const uploadBannerImage = async (file) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const safeExt = ext.replace(/[^a-z0-9]/g, '') || 'jpg';
    const uniqueId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    const filePath = `banners/${Date.now()}-${uniqueId}.${safeExt}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const title = formData.title.trim();
    if (!title) {
      setFormError('Opportunity title is required.');
      return;
    }

    const applyUrl = formData.apply_url.trim();
    if (applyUrl && !isValidHttpUrl(applyUrl)) {
      setFormError('Apply Link must be a valid URL starting with https:// or http://');
      return;
    }

    const manualImageUrl = formData.image_url.trim();
    if (!selectedFile && manualImageUrl && !isValidHttpUrl(manualImageUrl)) {
      setFormError('Banner Image URL must start with https:// or http://');
      return;
    }

    setSaving(true);

    try {
      let finalImageUrl = manualImageUrl || null;

      if (selectedFile) {
        setUploadingImage(true);
        finalImageUrl = await uploadBannerImage(selectedFile);
        setUploadingImage(false);
      }

      const payload = {
        title,
        image_url: finalImageUrl,
        category: formData.category,
        level: formData.level,
        funding_type: formData.funding_type,
        country: formData.country.trim() || null,
        deadline: formData.deadline || null,
        description: formData.description.trim() || null,
        apply_url: applyUrl || null,
        updated_at: new Date().toISOString(),
      };

      if (editingId) {
        const { error } = await supabase
          .from(SUPABASE_TABLE)
          .update(payload)
          .eq('id', editingId);

        if (error) throw error;
        showToast('Opportunity updated successfully!');
      } else {
        const { error } = await supabase.from(SUPABASE_TABLE).insert([payload]);
        if (error) throw error;
        showToast('New opportunity published!');
      }

      resetForm();
      await fetchOpportunities();
    } catch (err) {
      setUploadingImage(false);
      const message =
        err?.message || 'Could not save the opportunity. Please try again.';
      setFormError(message);
      showToast(message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      const { error } = await supabase
        .from(SUPABASE_TABLE)
        .delete()
        .eq('id', deleteTarget.id);

      if (error) throw error;

      setOpportunities((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      showToast('Opportunity deleted.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err?.message || 'Failed to delete opportunity.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/admin-login', { replace: true });
  };

  const stats = useMemo(() => {
    let open = 0;
    let closingSoon = 0;
    let expired = 0;

    for (const item of opportunities) {
      const info = getDeadlineInfo(item.deadline);
      if (info.isExpired) expired += 1;
      else {
        open += 1;
        if (info.isClosingSoon) closingSoon += 1;
      }
    }

    return { total: opportunities.length, open, closingSoon, expired };
  }, [opportunities]);

  const filteredTableItems = useMemo(() => {
    const query = tableSearch.trim().toLowerCase();

    return opportunities.filter((item) => {
      const info = getDeadlineInfo(item.deadline);
      if (statusFilter === 'open' && info.isExpired) return false;
      if (statusFilter === 'expired' && !info.isExpired) return false;

      if (query) {
        const text = [item.title, item.country, item.category, item.level]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(query)) return false;
      }
      return true;
    });
  }, [opportunities, tableSearch, statusFilter]);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-navy-800/40 bg-navy-900 text-white shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={BRAND.logoPath}
              alt={`${BRAND.name} logo`}
              className="h-9 w-9 shrink-0 rounded-full border border-gold-400 object-cover"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-white sm:text-base">
                {BRAND.name}
              </p>
              <p className="text-[11px] font-medium text-gold-300">Admin Dashboard</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {user?.email && (
              <span className="hidden rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 lg:inline">
                {user.email}
              </span>
            )}
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:px-3.5 sm:text-sm"
            >
              <ExternalLink className="h-3.5 w-3.5 text-gold-300" />
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Live Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gold-400/50 bg-gold-400/10 px-3 py-2 text-xs font-semibold text-gold-200 transition-colors hover:bg-gold-400 hover:text-navy-950 sm:px-3.5 sm:text-sm"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Stats Row */}
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Listings
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
              {stats.total}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
              Open on Site
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-emerald-700">
              {stats.open}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-200/80 bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Closing Soon (≤7d)
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-amber-700">
              {stats.closingSoon}
            </p>
          </div>
          <div className="rounded-2xl border border-red-200/80 bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Expired (Hidden)
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold text-red-700">
              {stats.expired}
            </p>
          </div>
        </section>

        {/* Create / Edit Form */}
        <section
          ref={formRef}
          className={`scroll-mt-24 rounded-3xl border bg-white p-6 shadow-card transition-all sm:p-8 ${
            editingId
              ? 'border-gold-400 ring-4 ring-gold-100'
              : 'border-slate-200/90'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  editingId
                    ? 'bg-gold-100 text-gold-700'
                    : 'bg-navy-50 text-navy-800'
                }`}
              >
                {editingId ? (
                  <Pencil className="h-5 w-5" />
                ) : (
                  <PlusCircle className="h-5 w-5" />
                )}
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-navy-900">
                  {editingId ? 'Edit Opportunity' : 'Post New Opportunity'}
                </h2>
                <p className="text-xs text-slate-500 sm:text-sm">
                  {editingId
                    ? 'Update the fields below and save your changes.'
                    : 'Expired listings are automatically hidden on the public homepage.'}
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
                Cancel Edit
              </button>
            )}
          </div>

          {formError && (
            <div
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Left Column: Core Fields */}
              <div className="space-y-5 lg:col-span-2">
                <div>
                  <label
                    htmlFor="title"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Opportunity Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    required
                    value={formData.title}
                    onChange={handleFieldChange}
                    placeholder="e.g., Erasmus Mundus Joint Masters Scholarship 2027"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="category"
                      className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                      Category
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleFieldChange}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                    >
                      {FORM_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="level"
                      className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                      Education Level
                    </label>
                    <select
                      id="level"
                      name="level"
                      value={formData.level}
                      onChange={handleFieldChange}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                    >
                      {FORM_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="funding_type"
                      className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                      Funding Type
                    </label>
                    <select
                      id="funding_type"
                      name="funding_type"
                      value={formData.funding_type}
                      onChange={handleFieldChange}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-800 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                    >
                      {FORM_FUNDING_TYPES.map((funding) => (
                        <option key={funding} value={funding}>
                          {funding}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="country"
                      className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                      Country / University
                    </label>
                    <input
                      id="country"
                      name="country"
                      type="text"
                      value={formData.country}
                      onChange={handleFieldChange}
                      placeholder="e.g., Italy — University of Bologna"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="deadline"
                      className="mb-1.5 block text-sm font-semibold text-slate-700"
                    >
                      Application Deadline
                    </label>
                    <input
                      id="deadline"
                      name="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={handleFieldChange}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="apply_url"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    External Apply Link
                  </label>
                  <div className="relative">
                    <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="apply_url"
                      name="apply_url"
                      type="url"
                      value={formData.apply_url}
                      onChange={handleFieldChange}
                      placeholder="https://official-university-portal.edu/apply"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-1.5 block text-sm font-semibold text-slate-700"
                  >
                    Description & Eligibility Details
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={6}
                    value={formData.description}
                    onChange={handleFieldChange}
                    placeholder="Summarize benefits, eligibility requirements, required documents, and how to apply. Line breaks will be preserved on the details page."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder-slate-400 transition-colors focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-navy-100"
                  />
                </div>
              </div>

              {/* Right Column: Banner Image Upload */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-slate-700">
                    Banner Image
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowUrlInput((prev) => !prev)}
                    className="text-xs font-semibold text-navy-700 hover:text-gold-600"
                  >
                    {showUrlInput ? 'Hide URL input' : 'Or paste URL'}
                  </button>
                </div>

                <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-4 text-center transition-colors hover:border-navy-300">
                  {previewUrl ? (
                    <div className="space-y-3">
                      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-navy-900 shadow-sm">
                        <img
                          src={previewUrl}
                          alt="Banner preview"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={clearImageSelection}
                          className="absolute right-2 top-2 rounded-full bg-navy-950/75 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-red-600"
                          aria-label="Remove image"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-navy-800 transition-colors hover:bg-navy-50"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Replace Banner Image
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex w-full flex-col items-center justify-center py-10 text-center"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-100 text-navy-700">
                        <ImagePlus className="h-6 w-6" />
                      </div>
                      <p className="mt-3 text-sm font-semibold text-navy-900">
                        Upload Banner Image
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        PNG, JPG, or WebP • Max 5 MB
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Uploads to <code className="font-mono">{STORAGE_BUCKET}</code>
                      </p>
                    </button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {showUrlInput && (
                  <div>
                    <label
                      htmlFor="image_url"
                      className="mb-1 block text-xs font-semibold text-slate-600"
                    >
                      External Image URL
                    </label>
                    <input
                      id="image_url"
                      name="image_url"
                      type="url"
                      value={formData.image_url}
                      onChange={handleFieldChange}
                      placeholder="https://example.com/banner.jpg"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-navy-500 focus:outline-none focus:ring-2 focus:ring-navy-100"
                    />
                  </div>
                )}

                <div className="rounded-xl border border-slate-200/80 bg-navy-50/50 p-3.5 text-xs leading-relaxed text-slate-600">
                  <strong className="text-navy-900">Tip:</strong> Landscape images
                  (16:9 ratio, around 1200×675px) look crispest on listing cards and
                  Telegram link previews.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-w-[180px] items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-navy-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {uploadingImage ? 'Uploading image…' : 'Saving…'}
                  </>
                ) : editingId ? (
                  'Save Changes'
                ) : (
                  'Publish Opportunity'
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Listings Management Table */}
        <section className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">
                Manage Listings ({filteredTableItems.length})
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                View, edit, or delete all posted opportunities including expired ones.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Search listings…"
                  className="w-48 rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-navy-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-100 sm:w-56 sm:text-sm"
                />
              </div>

              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs font-semibold">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'open', label: 'Open' },
                  { id: 'expired', label: 'Expired' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`rounded-lg px-3 py-1.5 transition-colors ${
                      statusFilter === tab.id
                        ? 'bg-navy-900 text-white shadow-sm'
                        : 'text-slate-600 hover:text-navy-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={fetchOpportunities}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
                title="Refresh listings"
                aria-label="Refresh listings"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-navy-900" />
            </div>
          ) : fetchError ? (
            <div className="p-10 text-center">
              <AlertCircle className="mx-auto h-9 w-9 text-red-500" />
              <p className="mt-3 text-sm font-medium text-red-700">{fetchError}</p>
              <button
                type="button"
                onClick={fetchOpportunities}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : filteredTableItems.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-display text-base font-bold text-navy-900">
                No opportunities found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {opportunities.length === 0
                  ? 'Use the form above to publish your first opportunity.'
                  : 'Try clearing your search or status filter.'}
              </p>
            </div>
          ) : (
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">Opportunity</th>
                    <th className="px-4 py-3.5">Category & Funding</th>
                    <th className="px-4 py-3.5">Deadline & Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredTableItems.map((item) => {
                    const deadline = getDeadlineInfo(item.deadline);
                    const isBeingEdited = editingId === item.id;

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isBeingEdited ? 'bg-gold-50/70' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-navy-900">
                              <img
                                src={item.image_url || BRAND.logoPath}
                                alt={item.title}
                                onError={(e) => {
                                  e.currentTarget.src = BRAND.logoPath;
                                }}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 max-w-xs">
                              <Link
                                to={`/opportunity/${item.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block truncate font-display font-bold text-navy-900 hover:text-navy-600 hover:underline"
                              >
                                {item.title}
                              </Link>
                              <p className="mt-0.5 truncate text-xs text-slate-500">
                                {[item.country, item.level].filter(Boolean).join(' • ') ||
                                  'General'}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            <CategoryBadge value={item.category} />
                            <FundingBadge value={item.funding_type} />
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col items-start gap-1">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              {deadline.label}
                            </span>
                            <DeadlineBadge
                              status={deadline.status}
                              label={
                                deadline.isExpired
                                  ? 'Expired'
                                  : deadline.isClosingSoon
                                  ? deadline.relativeLabel
                                  : 'Open'
                              }
                            />
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-800 transition-colors hover:border-navy-300 hover:bg-navy-50"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Opportunity?"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Yes, Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

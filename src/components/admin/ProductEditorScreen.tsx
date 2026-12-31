import React from "react";
import { ArrowLeft, ImagePlus, Loader2, Trash2 } from "lucide-react";
import {
  createProduct,
  deleteProduct,
  updateProduct,
  uploadProductImage,
} from "../../lib/api";
import { Product, StoreSection } from "../../types";

interface ProductEditorScreenProps {
  product: Product | null;
  sections: StoreSection[];
  defaultSectionSlug?: string;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

export default function ProductEditorScreen({
  product,
  sections,
  defaultSectionSlug,
  onClose,
  onSaved,
}: ProductEditorScreenProps) {
  const isNew = !product;
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const [name, setName] = React.useState(product?.name ?? "");
  const [sectionSlug, setSectionSlug] = React.useState(
    product?.sectionSlug ||
      product?.category ||
      defaultSectionSlug ||
      sections[0]?.slug ||
      ""
  );
  const [imageUrl, setImageUrl] = React.useState(product?.imageUrl ?? "");
  const [description, setDescription] = React.useState(product?.description ?? "");
  const [colorsText, setColorsText] = React.useState(
    product?.colors?.join(", ") ?? ""
  );
  const [sizesText, setSizesText] = React.useState(
    product?.sizes?.join(", ") ?? ""
  );
  const [isOrganic, setIsOrganic] = React.useState(Boolean(product?.isOrganic));

  const [uploading, setUploading] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const canSave =
    name.trim().length > 0 &&
    sectionSlug.length > 0 &&
    imageUrl.trim().length > 0 &&
    !uploading &&
    !saving &&
    !deleting;

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const url = await uploadProductImage(file);
      setImageUrl(url);
    } catch (err: any) {
      setError(err?.message || "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFileSelected(file);
  };

  const parseList = (text: string) =>
    text
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!canSave) {
      if (!imageUrl.trim()) setError("Upload a product image first.");
      else if (!name.trim()) setError("Enter a product name.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: name.trim(),
        price: product?.price ?? 0,
        sectionSlug,
        imageUrl: imageUrl.trim(),
        description: description.trim(),
        colors: parseList(colorsText),
        sizes: parseList(sizesText),
        isOrganic,
      };

      if (isNew) {
        await createProduct(payload);
      } else {
        await updateProduct(product.id, payload);
      }
      await onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!product || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteProduct(product.id);
      await onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.message || "Could not delete product.");
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface font-bevietnam overflow-y-auto">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-surface/85 backdrop-blur-md border-b border-surface-dim/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors min-w-[72px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <h1 className="font-quicksand font-bold text-base text-on-surface truncate text-center">
            {isNew ? "New Product" : product.name}
          </h1>

          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={!canSave}
            className="inline-flex items-center justify-center gap-1.5 bg-primary-brand hover:bg-primary-container-brand disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold px-5 h-9 rounded-full transition-all shadow-xs min-w-[80px] active:scale-[0.98]"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{saving ? "Saving" : "Save"}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl bg-surface-container-lowest border border-secondary-brand/30 px-4 py-3 text-xs font-medium text-secondary-brand"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          {/* Image Card */}
          <div className="lg:col-span-5 bg-surface-container-lowest rounded-[2rem] border border-surface-dim/70 p-4 card-shadow space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleFileSelected(e.target.files?.[0])}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              disabled={uploading}
              className={`relative w-full aspect-square rounded-2xl overflow-hidden border transition-all flex items-center justify-center bg-surface-container-low group ${
                isDragging
                  ? "border-primary-brand ring-2 ring-primary-brand/20"
                  : "border-surface-dim/80 hover:border-primary-brand/50"
              }`}
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={name || "Product preview"}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-on-surface-variant">
                  <ImagePlus className="w-7 h-7 opacity-60" />
                  <span className="text-xs font-medium">Upload photo</span>
                </div>
              )}

              {uploading && (
                <div className="absolute inset-0 bg-surface-container-lowest/75 backdrop-blur-xs flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 text-primary-brand animate-spin" />
                  <span className="text-xs font-medium text-on-surface">
                    Uploading
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="w-full h-10 rounded-full bg-surface-container-low hover:bg-surface-container-high border border-surface-dim/80 text-xs font-semibold text-on-surface transition-colors disabled:opacity-50"
            >
              {uploading
                ? "Uploading..."
                : imageUrl
                ? "Replace Photo"
                : "Choose Photo"}
            </button>
          </div>

          {/* Fields Card */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-surface-container-lowest rounded-[2rem] border border-surface-dim/70 p-6 sm:p-8 card-shadow space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="product-name"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
                >
                  Name
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Heirloom Knit Cardigan"
                  className="w-full h-11 rounded-xl bg-surface-container-low/60 border border-surface-dim px-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/45 focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="product-section"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
                >
                  Section
                </label>
                <select
                  id="product-section"
                  required
                  value={sectionSlug}
                  onChange={(e) => setSectionSlug(e.target.value)}
                  className="w-full h-11 rounded-xl bg-surface-container-low/60 border border-surface-dim px-3.5 text-sm text-on-surface focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all"
                >
                  {sections.map((section) => (
                    <option key={section.slug} value={section.slug}>
                      {section.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="product-description"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
                >
                  Description
                </label>
                <textarea
                  id="product-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short product description"
                  className="w-full rounded-xl bg-surface-container-low/60 border border-surface-dim px-3.5 py-3 text-sm text-on-surface leading-relaxed placeholder:text-on-surface-variant/45 focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all resize-y"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="product-colors"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
                  >
                    Colors
                  </label>
                  <input
                    id="product-colors"
                    type="text"
                    value={colorsText}
                    onChange={(e) => setColorsText(e.target.value)}
                    placeholder="Oatmeal, Sage"
                    className="w-full h-11 rounded-xl bg-surface-container-low/60 border border-surface-dim px-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/45 focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="product-sizes"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
                  >
                    Sizes
                  </label>
                  <input
                    id="product-sizes"
                    type="text"
                    value={sizesText}
                    onChange={(e) => setSizesText(e.target.value)}
                    placeholder="0-3m, 3-6m, 6-12m"
                    className="w-full h-11 rounded-xl bg-surface-container-low/60 border border-surface-dim px-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/45 focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-surface-container-high flex items-center justify-between">
                <span className="text-sm font-medium text-on-surface">
                  Organic
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOrganic}
                  aria-label="Organic"
                  onClick={() => setIsOrganic((prev) => !prev)}
                  className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                    isOrganic ? "bg-primary-brand" : "bg-surface-dim"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                      isOrganic ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {!isNew && (
              <div className="flex items-center justify-end gap-3 px-1">
                {confirmDelete ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                      className="text-xs font-semibold text-on-surface-variant hover:text-on-surface px-4 h-9 rounded-full"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete()}
                      disabled={deleting}
                      className="inline-flex items-center gap-1.5 bg-secondary-brand hover:bg-secondary-container text-white text-xs font-bold px-4 h-9 rounded-full transition-colors disabled:opacity-50"
                    >
                      {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Delete Product</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary-brand hover:opacity-80 transition-opacity px-2 py-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}

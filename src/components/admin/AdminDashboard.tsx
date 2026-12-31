import React from "react";
import {
  ArrowLeft,
  ChevronRight,
  Loader2,
  LogOut,
  Plus,
  Trash2,
} from "lucide-react";
import {
  adminLogout,
  createSection,
  deleteSection,
  fetchSections,
} from "../../lib/api";
import { AdminUser, Product, StoreSection } from "../../types";
import { AdminListSkeleton } from "../Skeletons";
import ProductEditorScreen from "./ProductEditorScreen";

interface AdminDashboardProps {
  admin: AdminUser;
  onLogout: () => void;
  onBackToStore: () => void;
}

export default function AdminDashboard({
  onLogout,
  onBackToStore,
}: AdminDashboardProps) {
  const [sections, setSections] = React.useState<StoreSection[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Full-screen editor state
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null);
  const [defaultSectionSlug, setDefaultSectionSlug] = React.useState<string | undefined>(undefined);

  // Add section inline form
  const [addingSection, setAddingSection] = React.useState(false);
  const [newSectionTitle, setNewSectionTitle] = React.useState("");
  const [creatingSection, setCreatingSection] = React.useState(false);

  const loadData = React.useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const data = await fetchSections();
      setSections(data);
    } catch (err: any) {
      setError(err?.message || "Failed to load catalog.");
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadData(true);
  }, [loadData]);

  const handleOpenNewProduct = (sectionSlug?: string) => {
    setEditingProduct(null);
    setDefaultSectionSlug(sectionSlug);
    setEditorOpen(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    setEditingProduct(product);
    setDefaultSectionSlug(product.sectionSlug || product.category);
    setEditorOpen(true);
  };

  const handleCreateSection = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newSectionTitle.trim();
    if (!title || creatingSection) return;

    setCreatingSection(true);
    setError(null);
    try {
      await createSection({ title });
      setNewSectionTitle("");
      setAddingSection(false);
      await loadData(false);
    } catch (err: any) {
      setError(err?.message || "Could not create section.");
    } finally {
      setCreatingSection(false);
    }
  };

  const handleDeleteEmptySection = async (id: string) => {
    setError(null);
    try {
      await deleteSection(id);
      await loadData(false);
    } catch (err: any) {
      setError(err?.message || "Could not delete section.");
    }
  };

  const handleSignOut = () => {
    adminLogout();
    onLogout();
  };

  return (
    <div className="min-h-screen bg-surface font-bevietnam pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-surface/85 backdrop-blur-md border-b border-surface-dim/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors shrink-0"
              aria-label="Back to storefront"
              title="Back to storefront"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="font-quicksand font-bold text-lg text-on-surface truncate">
              Catalog
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAddingSection((prev) => !prev)}
              className="h-9 px-3.5 rounded-full bg-surface-container-low hover:bg-surface-container-high border border-surface-dim/80 text-xs font-semibold text-on-surface transition-colors"
            >
              New Section
            </button>

            <button
              type="button"
              onClick={() => handleOpenNewProduct()}
              disabled={sections.length === 0}
              className="inline-flex items-center gap-1 h-9 px-4 rounded-full bg-primary-brand hover:bg-primary-container-brand disabled:opacity-45 text-white text-xs font-bold transition-all shadow-xs active:scale-[0.98]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:text-secondary-brand hover:bg-surface-container-low transition-colors"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-8">
        {addingSection && (
          <form
            onSubmit={handleCreateSection}
            className="bg-surface-container-lowest rounded-3xl border border-surface-dim/70 p-4 sm:p-5 card-shadow flex items-center gap-3"
          >
            <input
              type="text"
              autoFocus
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              placeholder="Section name"
              className="flex-1 h-10 rounded-xl bg-surface-container-low/60 border border-surface-dim px-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all"
            />
            <button
              type="button"
              onClick={() => {
                setAddingSection(false);
                setNewSectionTitle("");
              }}
              className="h-10 px-3 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!newSectionTitle.trim() || creatingSection}
              className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-primary-brand hover:bg-primary-container-brand disabled:opacity-45 text-white text-xs font-bold transition-colors"
            >
              {creatingSection && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Create</span>
            </button>
          </form>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-surface-container-lowest border border-secondary-brand/30 px-4 py-3 text-xs font-medium text-secondary-brand flex items-center justify-between gap-3"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadData(true)}
              className="underline font-semibold shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <AdminListSkeleton />
        ) : sections.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-3xl border border-surface-dim/70 p-10 text-center card-shadow space-y-3">
            <p className="text-sm font-medium text-on-surface">No sections yet</p>
            <button
              type="button"
              onClick={() => setAddingSection(true)}
              className="h-10 px-5 rounded-full bg-primary-brand text-white text-xs font-bold"
            >
              Create Section
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.id}>
                {/* Section Separator Header */}
                <div className="flex items-center justify-between px-4 pb-2.5">
                  <h2 className="text-[11px] font-bold uppercase tracking-widest text-on-surface-variant">
                    {section.title}
                  </h2>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-medium tabular-nums text-on-surface-variant/75">
                      {section.products.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenNewProduct(section.slug)}
                      className="text-[11px] font-semibold text-primary-brand hover:underline"
                    >
                      Add
                    </button>
                    {section.products.length === 0 && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteEmptySection(section.id)}
                        aria-label={`Delete ${section.title}`}
                        className="text-on-surface-variant/60 hover:text-secondary-brand transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Grouped Product Table */}
                <div className="bg-surface-container-lowest rounded-3xl border border-surface-dim/70 overflow-hidden divide-y divide-surface-container-high/80 card-shadow">
                  {section.products.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => handleOpenNewProduct(section.slug)}
                      className="w-full px-5 py-6 text-left text-xs text-on-surface-variant hover:bg-surface-container-low/40 transition-colors"
                    >
                      No products in {section.title}. Tap to add one.
                    </button>
                  ) : (
                    section.products.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleOpenEditProduct(product)}
                        className="w-full flex items-center gap-4 px-4 py-3.5 sm:px-5 text-left hover:bg-surface-container-low/45 active:bg-surface-container-low transition-colors"
                      >
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-12 h-12 rounded-xl object-cover bg-surface-container-low border border-surface-dim/60 shrink-0"
                          referrerPolicy="no-referrer"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="font-quicksand font-bold text-sm text-on-surface truncate">
                            {product.name}
                          </div>
                          <div className="text-xs text-on-surface-variant truncate mt-0.5">
                            {product.isOrganic ? "Organic · " : ""}
                            {product.sizes.length} {product.sizes.length === 1 ? "size" : "sizes"}
                          </div>
                        </div>

                        <ChevronRight className="w-4 h-4 text-on-surface-variant/50 shrink-0" />
                      </button>
                    ))
                  )}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      {/* Full-Screen Product Editor */}
      {editorOpen && (
        <ProductEditorScreen
          product={editingProduct}
          sections={sections}
          defaultSectionSlug={defaultSectionSlug}
          onClose={() => setEditorOpen(false)}
          onSaved={() => loadData(false)}
        />
      )}
    </div>
  );
}

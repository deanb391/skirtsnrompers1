import React from "react";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import { adminLogin } from "../../lib/api";
import { AdminUser } from "../../types";

interface AdminLoginProps {
  onSuccess: (admin: AdminUser) => void;
  onBackToStore: () => void;
}

export default function AdminLogin({ onSuccess, onBackToStore }: AdminLoginProps) {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !submitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);
    try {
      const { admin } = await adminLogin(email.trim(), password);
      onSuccess(admin);
    } catch (err: any) {
      setError(err?.message || "Incorrect email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface font-bevietnam flex flex-col">
      <div className="px-6 py-5 max-w-5xl w-full mx-auto">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-on-surface-variant hover:text-on-surface transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Storefront
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 pb-20">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm bg-surface-container-lowest rounded-[2rem] border border-surface-dim/70 p-8 card-shadow space-y-6"
        >
          <div className="text-center space-y-1.5">
            <h1 className="font-quicksand font-bold text-2xl text-on-surface">
              <span className="text-secondary-brand">Skirts</span>{" "}
              <span className="text-on-surface">‘n’</span>{" "}
              <span className="text-primary-brand">Rompers</span>
            </h1>
            <p className="text-xs text-on-surface-variant">Admin sign in</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="admin@skirtsnrompers.com"
                className="w-full h-11 rounded-xl bg-surface-container-low/70 border border-surface-dim px-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter password"
                  className="w-full h-11 rounded-xl bg-surface-container-low/70 border border-surface-dim pl-3.5 pr-11 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-hidden focus:ring-2 focus:ring-primary-brand/25 focus:border-primary-brand transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-secondary-brand text-center" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full h-11 rounded-full bg-primary-brand hover:bg-primary-container-brand disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.99]"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? "Signing in" : "Sign In"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

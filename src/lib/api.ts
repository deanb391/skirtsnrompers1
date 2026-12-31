import { AdminUser, Product, StoreSection } from "../types";

const env = (import.meta as { env?: Record<string, string | undefined> }).env;

export const API_BASE =
  env?.VITE_API_BASE ||
  "https://www.ed-library.app/api/skirt-n-rompers";

export const UPLOAD_URL =
  env?.VITE_UPLOAD_URL || "https://www.ed-library.app/api/upload";

const TOKEN_STORAGE_KEY = "snr_admin_token";

export function getStoredAdminToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAdminToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function authHeaders(token?: string | null): HeadersInit {
  const t = token ?? getStoredAdminToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as any)?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchSections(): Promise<StoreSection[]> {
  const res = await fetch(`${API_BASE}/sections`);
  const data = await parseJson<{ sections: StoreSection[] }>(res);
  return (data.sections || []).map((section) => ({
    ...section,
    products: (section.products || []).map((p) => ({
      ...p,
      category: p.sectionSlug || p.category,
    })),
  }));
}

export async function createSection(payload: {
  title: string;
  subtitle?: string;
}): Promise<StoreSection> {
  const res = await fetch(`${API_BASE}/sections`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ section: StoreSection }>(res);
  return data.section;
}

export async function deleteSection(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/sections/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function createProduct(payload: {
  name: string;
  price: number;
  sectionSlug: string;
  imageUrl: string;
  description: string;
  colors: string[];
  sizes: string[];
  isOrganic: boolean;
}): Promise<Product> {
  const res = await fetch(`${API_BASE}/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ product: Product }>(res);
  return data.product;
}

export async function updateProduct(
  id: string,
  payload: Partial<{
    name: string;
    price: number;
    sectionSlug: string;
    imageUrl: string;
    description: string;
    colors: string[];
    sizes: string[];
    isOrganic: boolean;
  }>
): Promise<Product> {
  const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ product: Product }>(res);
  return data.product;
}

export async function deleteProduct(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function adminLogin(
  email: string,
  password: string
): Promise<{ token: string; admin: AdminUser }> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await parseJson<{ token: string; admin: AdminUser }>(res);
  setStoredAdminToken(data.token);
  return data;
}

export async function fetchAdminMe(): Promise<AdminUser | null> {
  const token = getStoredAdminToken();
  if (!token) return null;
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: authHeaders(token),
    });
    if (!res.ok) {
      setStoredAdminToken(null);
      return null;
    }
    const data = await parseJson<{ admin: AdminUser }>(res);
    return data.admin;
  } catch {
    return null;
  }
}

export function adminLogout() {
  setStoredAdminToken(null);
}

export async function uploadProductImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "skirt-n-rompers");
  formData.append("type", "image");

  const res = await fetch(UPLOAD_URL, {
    method: "POST",
    body: formData,
  });
  const data = await parseJson<{ url: string }>(res);
  if (!data.url) {
    throw new Error("Upload succeeded without returning an image URL.");
  }
  return data.url;
}

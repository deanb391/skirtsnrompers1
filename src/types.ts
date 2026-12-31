export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  sectionSlug?: string;
  imageUrl: string;
  description: string;
  colors: string[];
  sizes: string[];
  isOrganic?: boolean;
  sortOrder?: number;
}

export interface StoreSection {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  sortOrder: number;
  products: Product[];
}

export interface AdminUser {
  id: string;
  email: string;
  name?: string | null;
}

export interface StylingPersona {
  id: "creative" | "elegant" | "adventurous" | "confident";
  title: string;
  subtitle: string;
  description: string;
  traits: string[];
  colorPalette: string[];
  suggestedProducts: string[];
  iconName: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: {
    label: string;
    description: string;
    persona: "creative" | "elegant" | "adventurous" | "confident";
    icon: string;
  }[];
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

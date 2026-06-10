export type ArticleCategory = 'scene' | 'drops' | 'pour' | 'venues';

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: ArticleCategory;
  subcategory?: string;
  author: string;
  date: string;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
  tags: string[];
}

export interface Venue {
  id: string;
  slug: string;
  name: string;
  neighborhood: string;
  borough: string;
  address: string;
  lat: number;
  lng: number;
  hours: {
    monday?: string;
    tuesday?: string;
    wednesday?: string;
    thursday?: string;
    friday?: string;
    saturday?: string;
    sunday?: string;
  };
  phone?: string;
  website?: string;
  instagram?: string;
  description: string;
  vibe_tags: string[];
  drink_highlights: string[];
  price_range: '$' | '$$' | '$$$';
  verified: boolean;
  verified_date: string;
  source: string;
  status: 'open' | 'closed' | 'popup';
  imageUrl: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: 'beer' | 'wine' | 'spirit' | 'mixer' | 'tonic' | 'elixir' | 'other';
  description: string;
  launch_date: string;
  available_at: string[];
  price_point?: string;
  imageUrl: string;
  tags: string[];
  featured: boolean;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  description: string;
  ingredients: {
    amount: string;
    unit: string;
    item: string;
    note?: string;
  }[];
  steps: string[];
  glass: string;
  garnish: string;
  difficulty: 'easy' | 'medium' | 'advanced';
  tags: string[];
  imageUrl: string;
  featured: boolean;
}

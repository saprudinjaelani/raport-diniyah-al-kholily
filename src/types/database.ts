export type UserRole = "super_admin" | "admin" | "guru";

export interface PredicateRule {
  grade: string;
  min: number;
  max: number;
  description: string;
}

export interface Foundation {
  id: string;
  foundation_name: string;
  pesantren_name: string;
  address: string | null;
  village: string | null;
  district: string | null;
  regency: string | null;
  province: string | null;
  postal_code: string | null;
  logo_url: string | null;
  chairman_name: string | null;
  leader_name: string | null;
  phone: string | null;
  email: string | null;
}

export interface Institution {
  id: string;
  code: string;
  name: string;
  level: string | null;
  headmaster_name: string | null;
  headmaster_nip: string | null;
  address: string | null;
  is_active: boolean;
  is_demo: boolean;
}

export interface Teacher {
  id: string;
  user_id: string | null;
  institution_id: string | null;
  nip: string | null;
  nuptk: string | null;
  full_name: string;
  gender: "Laki-laki" | "Perempuan" | null;
  birth_place: string | null;
  birth_date: string | null;
  last_education: string | null;
  phone: string | null;
  address: string | null;
  photo_url: string | null;
  is_active: boolean;
  is_demo: boolean;
  institutions?: { name: string };
}

export interface Student {
  id: string;
  institution_id: string | null;
  nis: string;
  nisn: string | null;
  full_name: string;
  gender: "Laki-laki" | "Perempuan" | null;
  birth_place: string | null;
  birth_date: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  address: string | null;
  entry_year: number | null;
  photo_url: string | null;
  status: "Aktif" | "Nonaktif" | "Lulus" | "Pindah";
  is_demo: boolean;
  institutions?: { name: string };
}

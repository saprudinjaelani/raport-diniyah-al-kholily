-- ============================================================================
-- SISTEM INFORMASI RAPORT DINIYAH - YAYASAN PONDOK PESANTREN AL-KHOLILY
-- SKEMA DATABASE LENGKAP (21 TABEL + INDEX + RLS + TRIGGERS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. USER ROLES (super_admin, admin, guru)
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role VARCHAR(30) NOT NULL CHECK (role IN ('super_admin', 'admin', 'guru')),
    permissions JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 3. FOUNDATIONS (Profil Yayasan)
CREATE TABLE IF NOT EXISTS public.foundations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    foundation_name VARCHAR(255) NOT NULL DEFAULT 'YAYASAN PONDOK PESANTREN AL-KHOLILY',
    pesantren_name VARCHAR(255) NOT NULL DEFAULT 'PONDOK PESANTREN AL-KHOLILY',
    address TEXT,
    village VARCHAR(150),
    district VARCHAR(150),
    regency VARCHAR(150),
    province VARCHAR(150),
    postal_code VARCHAR(20),
    logo_url TEXT DEFAULT '/logo/Logo.png',
    chairman_name VARCHAR(200),
    leader_name VARCHAR(200),
    phone VARCHAR(50),
    email VARCHAR(150),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. INSTITUTIONS (Lembaga di bawah Yayasan)
CREATE TABLE IF NOT EXISTS public.institutions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    foundation_id UUID REFERENCES public.foundations(id) ON DELETE SET NULL,
    code VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    level VARCHAR(100),
    headmaster_name VARCHAR(200),
    headmaster_nip VARCHAR(50),
    address TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TEACHERS (Data Guru / Ustaz / Ustazah)
CREATE TABLE IF NOT EXISTS public.teachers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES public.profiles(id) ON DELETE SET NULL,
    institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
    nip VARCHAR(50) UNIQUE,
    nuptk VARCHAR(50) UNIQUE,
    full_name VARCHAR(200) NOT NULL,
    gender VARCHAR(20) CHECK (gender IN ('Laki-laki', 'Perempuan')),
    birth_place VARCHAR(150),
    birth_date DATE,
    last_education VARCHAR(100),
    phone VARCHAR(50),
    address TEXT,
    photo_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. STUDENTS (Data Santri)
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution_id UUID REFERENCES public.institutions(id) ON DELETE SET NULL,
    nis VARCHAR(50) UNIQUE NOT NULL,
    nisn VARCHAR(50),
    full_name VARCHAR(200) NOT NULL,
    gender VARCHAR(20) CHECK (gender IN ('Laki-laki', 'Perempuan')),
    birth_place VARCHAR(150),
    birth_date DATE,
    guardian_name VARCHAR(200),
    guardian_phone VARCHAR(50),
    address TEXT,
    entry_year INT,
    photo_url TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Nonaktif', 'Lulus', 'Pindah')),
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ACADEMIC YEARS (Tahun Ajaran)
CREATE TABLE IF NOT EXISTS public.academic_years (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL, -- Contoh: 2026/2027
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. SEMESTERS
CREATE TABLE IF NOT EXISTS public.semesters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    name VARCHAR(30) NOT NULL CHECK (name IN ('Ganjil', 'Genap')),
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    is_closed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(academic_year_id, name)
);

-- 9. CLASSES (Kelas / Rombongan Belajar)
CREATE TABLE IF NOT EXISTS public.classes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    homeroom_teacher_id UUID REFERENCES public.teachers(id) ON DELETE SET NULL,
    name VARCHAR(100) NOT NULL,
    grade_level VARCHAR(50) NOT NULL,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(institution_id, academic_year_id, name)
);

-- 10. CLASS STUDENTS (Riwayat Kelas Santri per Tahun Ajaran)
CREATE TABLE IF NOT EXISTS public.class_students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'Aktif',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, academic_year_id)
);

-- 11. SUBJECTS (Mata Pelajaran Diniyah)
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    kkm NUMERIC(5,2) NOT NULL DEFAULT 70.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. TEACHER ASSIGNMENTS (Penugasan Guru)
CREATE TABLE IF NOT EXISTS public.teacher_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES public.semesters(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    submission_status VARCHAR(40) NOT NULL DEFAULT 'Belum Diisi'
        CHECK (submission_status IN ('Belum Diisi', 'Sedang Dikerjakan', 'Menunggu Pemeriksaan', 'Selesai')),
    is_locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(teacher_id, academic_year_id, semester_id, class_id, subject_id)
);

-- 13. ASSESSMENT COMPONENTS (Komponen & Bobot Penilaian)
CREATE TABLE IF NOT EXISTS public.assessment_components (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    academic_year_id UUID REFERENCES public.academic_years(id) ON DELETE CASCADE,
    tugas_weight NUMERIC(5,2) NOT NULL DEFAULT 30.00,
    uts_weight NUMERIC(5,2) NOT NULL DEFAULT 30.00,
    uas_weight NUMERIC(5,2) NOT NULL DEFAULT 40.00,
    predicate_rules JSONB NOT NULL DEFAULT '[
      {"grade":"A","min":90,"max":100,"description":"Sangat Baik dalam memahami dan mengamalkan materi"},
      {"grade":"B","min":80,"max":89.99,"description":"Baik dalam memahami materi pembelajaran"},
      {"grade":"C","min":70,"max":79.99,"description":"Cukup dalam memahami materi pembelajaran"},
      {"grade":"D","min":0,"max":69.99,"description":"Perlu bimbingan lebih lanjut dalam memahami materi"}
    ]'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT check_total_weight CHECK (tugas_weight + uts_weight + uas_weight = 100.00)
);

-- 14. GRADES (Nilai Santri)
CREATE TABLE IF NOT EXISTS public.grades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.teachers(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES public.semesters(id) ON DELETE CASCADE,
    tugas_score NUMERIC(5,2) CHECK (tugas_score >= 0 AND tugas_score <= 100),
    uts_score NUMERIC(5,2) CHECK (uts_score >= 0 AND uts_score <= 100),
    uas_score NUMERIC(5,2) CHECK (uas_score >= 0 AND uas_score <= 100),
    final_score NUMERIC(5,2) CHECK (final_score >= 0 AND final_score <= 100),
    predicate VARCHAR(5),
    description TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'Draft'
        CHECK (status IN ('Draft', 'Menunggu Pemeriksaan', 'Terverifikasi', 'Terkunci')),
    updated_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, class_id, subject_id, academic_year_id, semester_id)
);

-- 15. REPORT CARDS (Header Raport Santri)
CREATE TABLE IF NOT EXISTS public.report_cards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    institution_id UUID NOT NULL REFERENCES public.institutions(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES public.semesters(id) ON DELETE CASCADE,
    status VARCHAR(30) NOT NULL DEFAULT 'Belum Lengkap'
        CHECK (status IN ('Belum Lengkap', 'Menunggu Pemeriksaan', 'Siap Diterbitkan', 'Sudah Diterbitkan')),
    published_at TIMESTAMPTZ,
    published_by UUID REFERENCES public.profiles(id),
    issue_place VARCHAR(150) DEFAULT 'Lombok Tengah',
    issue_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, class_id, academic_year_id, semester_id)
);

-- 16. REPORT CARD DETAILS (Snapshot Nilai Terbit)
CREATE TABLE IF NOT EXISTS public.report_card_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_card_id UUID NOT NULL REFERENCES public.report_cards(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    subject_code VARCHAR(20) NOT NULL,
    subject_name VARCHAR(200) NOT NULL,
    final_score NUMERIC(5,2) NOT NULL,
    predicate VARCHAR(5) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. ATTENDANCE (Rekap Absensi Santri)
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES public.semesters(id) ON DELETE CASCADE,
    sick_days INT NOT NULL DEFAULT 0,
    permission_days INT NOT NULL DEFAULT 0,
    absent_days INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, class_id, academic_year_id, semester_id)
);

-- 18. REPORT NOTES (Catatan Wali Kelas)
CREATE TABLE IF NOT EXISTS public.report_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
    academic_year_id UUID NOT NULL REFERENCES public.academic_years(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES public.semesters(id) ON DELETE CASCADE,
    homeroom_note TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, class_id, academic_year_id, semester_id)
);

-- 19. GRADE HISTORY (Riwayat Perubahan Nilai)
CREATE TABLE IF NOT EXISTS public.grade_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    grade_id UUID NOT NULL REFERENCES public.grades(id) ON DELETE CASCADE,
    changed_by UUID REFERENCES public.profiles(id),
    old_values JSONB,
    new_values JSONB,
    reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100),
    details JSONB,
    ip_address VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. BACKUP LOGS
CREATE TABLE IF NOT EXISTS public.backup_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    backup_type VARCHAR(30) NOT NULL DEFAULT 'MANUAL',
    file_name VARCHAR(255) NOT NULL,
    record_counts JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- INDEXES UNTUK PERFORMA
CREATE INDEX idx_grades_student ON public.grades(student_id);
CREATE INDEX idx_grades_period ON public.grades(academic_year_id, semester_id);
CREATE INDEX idx_assignments_teacher ON public.teacher_assignments(teacher_id, academic_year_id, semester_id);
CREATE INDEX idx_class_students_year ON public.class_students(academic_year_id, class_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- ============================================================================
-- HELPER FUNCTIONS & ROW LEVEL SECURITY (RLS)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS VARCHAR AS $$
  SELECT role FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(public.get_my_role() IN ('super_admin', 'admin'), FALSE);
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS pada semua tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.foundations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_card_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grade_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_logs ENABLE ROW LEVEL SECURITY;

-- Kebijakan Admin (Akses Penuh)
CREATE POLICY "Admin full access profiles" ON public.profiles FOR ALL USING (public.is_admin() OR id = auth.uid());
CREATE POLICY "Admin full access user_roles" ON public.user_roles FOR ALL USING (public.is_admin() OR user_id = auth.uid());
CREATE POLICY "Read foundations all auth" ON public.foundations FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage foundations" ON public.foundations FOR ALL USING (public.is_admin());
CREATE POLICY "Read institutions all auth" ON public.institutions FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage institutions" ON public.institutions FOR ALL USING (public.is_admin());
CREATE POLICY "Read teachers all auth" ON public.teachers FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Teacher update own profile" ON public.teachers FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Admin manage teachers" ON public.teachers FOR ALL USING (public.is_admin());
CREATE POLICY "Read students all auth" ON public.students FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage students" ON public.students FOR ALL USING (public.is_admin());
CREATE POLICY "Read academic_years all auth" ON public.academic_years FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage academic_years" ON public.academic_years FOR ALL USING (public.is_admin());
CREATE POLICY "Read semesters all auth" ON public.semesters FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage semesters" ON public.semesters FOR ALL USING (public.is_admin());
CREATE POLICY "Read classes all auth" ON public.classes FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage classes" ON public.classes FOR ALL USING (public.is_admin());
CREATE POLICY "Read class_students all auth" ON public.class_students FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage class_students" ON public.class_students FOR ALL USING (public.is_admin());
CREATE POLICY "Read subjects all auth" ON public.subjects FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage subjects" ON public.subjects FOR ALL USING (public.is_admin());

-- Teacher Assignments: Admin kelola semua, Guru hanya lihat penugasannya sendiri
CREATE POLICY "Admin manage assignments" ON public.teacher_assignments FOR ALL USING (public.is_admin());
CREATE POLICY "Teacher view own assignments" ON public.teacher_assignments FOR SELECT USING (
    teacher_id IN (SELECT id FROM public.teachers WHERE user_id = auth.uid())
);
CREATE POLICY "Teacher update own assignment status" ON public.teacher_assignments FOR UPDATE USING (
    teacher_id IN (SELECT id FROM public.teachers WHERE user_id = auth.uid()) AND is_active = TRUE AND is_locked = FALSE
);

CREATE POLICY "Read assessment_components all auth" ON public.assessment_components FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage assessment_components" ON public.assessment_components FOR ALL USING (public.is_admin());

-- Grades: Admin kelola semua; Guru hanya kelola nilai sesuai penugasan aktif & belum terkunci
CREATE POLICY "Admin manage grades" ON public.grades FOR ALL USING (public.is_admin());
CREATE POLICY "Teacher view assigned grades" ON public.grades FOR SELECT USING (
    teacher_id IN (SELECT id FROM public.teachers WHERE user_id = auth.uid())
);
CREATE POLICY "Teacher insert/update assigned grades" ON public.grades FOR ALL USING (
    status <> 'Terkunci' AND
    EXISTS (
        SELECT 1 FROM public.teacher_assignments ta
        JOIN public.teachers t ON t.id = ta.teacher_id
        WHERE t.user_id = auth.uid()
          AND ta.class_id = grades.class_id
          AND ta.subject_id = grades.subject_id
          AND ta.academic_year_id = grades.academic_year_id
          AND ta.semester_id = grades.semester_id
          AND ta.is_active = TRUE
          AND ta.is_locked = FALSE
    )
);

CREATE POLICY "Read report_cards auth" ON public.report_cards FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage report_cards" ON public.report_cards FOR ALL USING (public.is_admin());
CREATE POLICY "Read report_card_details auth" ON public.report_card_details FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin manage report_card_details" ON public.report_card_details FOR ALL USING (public.is_admin());
CREATE POLICY "Read/Write attendance auth" ON public.attendance FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Read/Write report_notes auth" ON public.report_notes FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin logs access" ON public.grade_history FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin audit_logs access" ON public.audit_logs FOR ALL USING (auth.uid() IS NOT NULL);
CREATE POLICY "Admin backup_logs access" ON public.backup_logs FOR ALL USING (public.is_admin());

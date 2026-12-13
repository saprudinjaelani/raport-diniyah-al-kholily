-- ============================================================================
-- DATA DEMO (CONTOH) - SISTEM INFORMASI RAPORT DINIYAH AL-KHOLILY
-- Catatan: Semua data demo ditandai is_demo = true agar mudah dibersihkan.
-- ============================================================================

INSERT INTO public.foundations (
    id, foundation_name, pesantren_name, address, village, district, regency, province, postal_code,
    chairman_name, leader_name, phone, email
) VALUES (
    '11111111-1111-1111-1111-111111111111',
    'YAYASAN PONDOK PESANTREN AL-KHOLILY',
    'PONDOK PESANTREN AL-KHOLILY',
    'Jl. Pendidikan Diniyah No. 01',
    'Selebung',
    'Batukliang',
    'Kabupaten Lombok Tengah',
    'Nusa Tenggara Barat',
    '83552',
    'Pimpinan Yayasan (Silakan Ubah di Profil Yayasan)',
    'Pengasuh Pondok Pesantren (Silakan Ubah)',
    '0812-0000-0000',
    'admin@alkholily.sch.id'
) ON CONFLICT (id) DO NOTHING;

-- Lembaga Contoh
INSERT INTO public.institutions (id, foundation_id, code, name, level, headmaster_name, is_active, is_demo) VALUES
('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'MDT-ULA', 'Madrasah Diniyah Takmiliyah Ula Al-Kholily (Demo)', 'Ula', 'Ust. Ahmad Fauzi, S.Pd.I', TRUE, TRUE),
('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'MDT-WUSTHA', 'Madrasah Diniyah Takmiliyah Wustha Al-Kholily (Demo)', 'Wustha', 'Ust. Muhammad Zainul, M.Pd', TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Tahun Ajaran & Semester
INSERT INTO public.academic_years (id, name, is_active) VALUES
('33333333-3333-3333-3333-333333333301', '2026/2027', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.semesters (id, academic_year_id, name, is_active, is_closed) VALUES
('44444444-4444-4444-4444-444444444401', '33333333-3333-3333-3333-333333333301', 'Ganjil', TRUE, FALSE),
('44444444-4444-4444-4444-444444444402', '33333333-3333-3333-3333-333333333301', 'Genap', FALSE, FALSE)
ON CONFLICT (id) DO NOTHING;

-- Komponen Penilaian Default (30% Tugas, 30% UTS, 40% UAS)
INSERT INTO public.assessment_components (id, academic_year_id, tugas_weight, uts_weight, uas_weight) VALUES
('55555555-5555-5555-5555-555555555501', '33333333-3333-3333-3333-333333333301', 30.00, 30.00, 40.00)
ON CONFLICT (id) DO NOTHING;

-- 5 Mata Pelajaran Diniyah
INSERT INTO public.subjects (id, institution_id, code, name, kkm, is_active, is_demo) VALUES
('66666666-6666-6666-6666-666666666601', '22222222-2222-2222-2222-222222222201', 'QH', 'Al-Qur''an Hadis', 75, TRUE, TRUE),
('66666666-6666-6666-6666-666666666602', '22222222-2222-2222-2222-222222222201', 'AA', 'Akidah Akhlak', 75, TRUE, TRUE),
('66666666-6666-6666-6666-666666666603', '22222222-2222-2222-2222-222222222201', 'FIK', 'Fikih', 75, TRUE, TRUE),
('66666666-6666-6666-6666-666666666604', '22222222-2222-2222-2222-222222222201', 'SKI', 'Sejarah Kebudayaan Islam', 70, TRUE, TRUE),
('66666666-6666-6666-6666-666666666605', '22222222-2222-2222-2222-222222222201', 'BA', 'Bahasa Arab', 70, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Guru Contoh (tanpa user_id dulu; akun dibuat via script seed-users atau Portal Admin)
INSERT INTO public.teachers (id, institution_id, nip, nuptk, full_name, gender, birth_place, birth_date, last_education, phone, address, is_active, is_demo) VALUES
('77777777-7777-7777-7777-777777777701', '22222222-2222-2222-2222-222222222201', '198801012015011001', '1234567890123451', 'Ust. Abdul Rahman, S.Pd.I (Demo)', 'Laki-laki', 'Lombok Tengah', '1988-01-01', 'S1 Pendidikan Agama Islam', '081911112222', 'Batukliang, Lombok Tengah', TRUE, TRUE),
('77777777-7777-7777-7777-777777777702', '22222222-2222-2222-2222-222222222201', '199205122018012002', '1234567890123452', 'Ustazah Siti Aminah, S.Ag (Demo)', 'Perempuan', 'Mataram', '1992-05-12', 'S1 Bahasa Arab', '081933334444', 'Praya, Lombok Tengah', TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Kelas Contoh
INSERT INTO public.classes (id, institution_id, academic_year_id, homeroom_teacher_id, name, grade_level, is_demo) VALUES
('88888888-8888-8888-8888-888888888801', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '77777777-7777-7777-7777-777777777701', 'Kelas 1 Ula A (Demo)', 'Tingkat 1', TRUE),
('88888888-8888-8888-8888-888888888802', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '77777777-7777-7777-7777-777777777702', 'Kelas 2 Ula A (Demo)', 'Tingkat 2', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Santri Contoh
INSERT INTO public.students (id, institution_id, nis, nisn, full_name, gender, birth_place, birth_date, guardian_name, guardian_phone, address, entry_year, status, is_demo) VALUES
('99999999-9999-9999-9999-999999999901', '22222222-2222-2222-2222-222222222201', '2026001', '0134567891', 'Muhammad Rizki Pratama (Demo)', 'Laki-laki', 'Lombok Tengah', '2014-03-10', 'H. Sulaiman', '081800001111', 'Selebung, Batukliang', 2026, 'Aktif', TRUE),
('99999999-9999-9999-9999-999999999902', '22222222-2222-2222-2222-222222222201', '2026002', '0134567892', 'Aisyah Nurul Hidayah (Demo)', 'Perempuan', 'Lombok Tengah', '2014-07-21', 'M. Tahir', '081800002222', 'Tojong-Ojong, Batukliang', 2026, 'Aktif', TRUE),
('99999999-9999-9999-9999-999999999903', '22222222-2222-2222-2222-222222222201', '2026003', '0134567893', 'Ahmad Zaki Al-Ghifari (Demo)', 'Laki-laki', 'Praya', '2014-11-05', 'Mahmudin', '081800003333', 'Mantang, Batukliang', 2026, 'Aktif', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Penempatan Santri di Kelas Tahun 2026/2027
INSERT INTO public.class_students (class_id, student_id, academic_year_id, status) VALUES
('88888888-8888-8888-8888-888888888801', '99999999-9999-9999-9999-999999999901', '33333333-3333-3333-3333-333333333301', 'Aktif'),
('88888888-8888-8888-8888-888888888801', '99999999-9999-9999-9999-999999999902', '33333333-3333-3333-3333-333333333301', 'Aktif'),
('88888888-8888-8888-8888-888888888801', '99999999-9999-9999-9999-999999999903', '33333333-3333-3333-3333-333333333301', 'Aktif')
ON CONFLICT (student_id, academic_year_id) DO NOTHING;

-- Penugasan Guru Contoh
INSERT INTO public.teacher_assignments (id, teacher_id, institution_id, academic_year_id, semester_id, class_id, subject_id, is_active, submission_status) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '77777777-7777-7777-7777-777777777701', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444401', '88888888-8888-8888-8888-888888888801', '66666666-6666-6666-6666-666666666601', TRUE, 'Sedang Dikerjakan'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '77777777-7777-7777-7777-777777777701', '22222222-2222-2222-2222-222222222201', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444401', '88888888-8888-8888-8888-888888888801', '66666666-6666-6666-6666-666666666603', TRUE, 'Belum Diisi')
ON CONFLICT (teacher_id, academic_year_id, semester_id, class_id, subject_id) DO NOTHING;

-- Nilai Contoh
INSERT INTO public.grades (student_id, class_id, subject_id, teacher_id, academic_year_id, semester_id, tugas_score, uts_score, uas_score, final_score, predicate, description, status) VALUES
('99999999-9999-9999-9999-999999999901', '88888888-8888-8888-8888-888888888801', '66666666-6666-6666-6666-666666666601', '77777777-7777-7777-7777-777777777701', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444401', 88, 85, 90, 87.90, 'B', 'Baik dalam memahami materi pembelajaran', 'Draft'),
('99999999-9999-9999-9999-999999999902', '88888888-8888-8888-8888-888888888801', '66666666-6666-6666-6666-666666666601', '77777777-7777-7777-7777-777777777701', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444401', 92, 90, 94, 92.20, 'A', 'Sangat Baik dalam memahami dan mengamalkan materi', 'Draft')
ON CONFLICT (student_id, class_id, subject_id, academic_year_id, semester_id) DO NOTHING;

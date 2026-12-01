-- Generated seed from data/paket.json
do $$
declare
  v_pkg uuid;
  v_q uuid;
  v_cat uuid;
begin
  -- package: Tryout SKD 1
  insert into public.exam_packages (slug, name, description, duration_minutes, access_type, max_attempts, show_explanation_after, status, is_simulation, passing_grade_twk, passing_grade_tiu, passing_grade_tkp, total_passing_grade, published_at)
  values ('to1', 'Tryout SKD 1', 'Paket simulasi SKD CPKNS.', 100, 'free', 0, 'submit', 'published', true, 65, 80, 166, 311, now())
  on conflict (slug) do update set name = excluded.name returning id into v_pkg;
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Kedaulatan berada di tangan rakyat dan dilaksanakan menurut...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Keputusan Presiden', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Undang-Undang Dasar', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Peraturan Daerah', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Hukum adat', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Ketetapan DPR', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Pancasila sebagai dasar negara tercantum dalam pembukaan UUD 1945 alinea ke...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Keempat', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Ketiga', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Kelima', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pertama', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Kedua', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Bahasa Indonesia ditetapkan sebagai bahasa negara dalam UUD 1945 pasal...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Pasal 36', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Pasal 36A', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Pasal 32', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pasal 30', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Pasal 35', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Sidang BPUPKI pertama berlangsung pada tanggal...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '7 Agustus 1945', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '18 Agustus 1945', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '29 Mei – 1 Juni 1945', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '22 Juni 1945', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '10 – 17 Juli 1945', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Pengertian wawasan nusantara yang paling tepat adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 5);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Doktrin militer nasional', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Cara pandang bangsa Indonesia tentang diri dan lingkungannya', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Ideologi politik tertentu', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Konsep pertahanan wilayah laut', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Kebijakan luar negeri bebas aktif', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Perjanjian yang membuat wilayah RI tinggal Yogyakarta dan sekitarnya adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 6);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Perjanjian Bongaya', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Roem-Royen', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Perjanjian Linggarjati', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Perjanjian Renville', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'KMB', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Integritas seorang ASN paling tercermin dari sikap...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 7);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Selalu menuruti atasan', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Bekerja saat diawasi', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengutamakan kepentingan kelompok', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menghindari tanggung jawab', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Konsisten antara ucapan dan tindakan', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ketentuan agama dan kepercayaan diatur dalam UUD 1945 pasal...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 8);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Pasal 28E', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Pasal 27', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Pasal 29', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pasal 31', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Pasal 30', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ancaman nonmiliter terhadap negara contohnya...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 9);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Blokade laut', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Spionase bersenjata', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Pemberontakan bersenjata', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Agresi militer', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Penyebaran hoaks dan narkoba', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Bentuk negara Indonesia menurut Pasal 1 ayat (1) UUD 1945 adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 10);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Federasi', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Serikat', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Monarki konstitusional', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Persemakmuran', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Kesatuan berbentuk republik', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Dekrit Presiden 5 Juli 1959 salah satu isinya adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 11);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Pembentukan RIS', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Penetapan Pancasila', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Kembali ke UUD 1945', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pembubaran PKI', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Pemilu pertama', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Bela negara menurut UUD 1945 diatur dalam pasal...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 12);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Pasal 28', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Pasal 31', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Pasal 33', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pasal 29 ayat (2)', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Pasal 27 ayat (3)', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lagu kebangsaan Indonesia Raya diatur dalam UU Nomor...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 13);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '17 Tahun 2003', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '12 Tahun 2011', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '5 Tahun 2014', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '20 Tahun 2023', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '24 Tahun 2009', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Organisasi Budi Utomo didirikan pada tahun...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 14);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '1928', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '1908', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '1926', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '1912', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '1911', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Semboyan Bhinneka Tunggal Ika diambil dari kitab...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 15);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Pararaton', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Negarakertagama', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Sutasoma', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Bharatayudha', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Arjunawiwaha', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Proklamasi kemerdekaan dibacakan di...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 16);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Rengasdengklok', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Gedung Sate', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Jl. Pegangsaan Timur 56', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Lapangan Ikada', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Rumah Laksamana Maeda', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lembaga negara yang berwenang mengubah dan menetapkan UUD adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 17);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'MPR', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'DPR', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Presiden', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'MK', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'DPD', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Sila ketiga Pancasila dilambangkan dengan...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 18);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Rantai', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Pohon beringin', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Bintang', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Padi dan kapas', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Kepala banteng', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Nasionalisme yang sehat ditunjukkan dengan...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 19);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengagungkan suku sendiri', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menolak semua budaya asing', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Anti produk impor sepenuhnya', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Cinta tanah air tanpa merendahkan bangsa lain', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Memusuhi negara tetangga', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Hak menguji undang-undang terhadap UUD 1945 merupakan kewenangan...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 20);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'DPR', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Komisi Yudisial', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'MPR', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mahkamah Agung', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mahkamah Konstitusi', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Sumpah Pemuda diikrarkan pada tanggal...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 21);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '10 November 1945', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '1 Juni 1945', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '28 Oktober 1928', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '20 Mei 1908', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '17 Agustus 1945', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Hari Kebangkitan Nasional diperingati setiap tanggal...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 22);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '2 Mei', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '20 Mei', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '28 Oktober', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '10 November', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '1 Oktober', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Pilar demokrasi Indonesia yang menjamin kebebasan berpendapat terdapat pada pasal...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 23);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Pasal 33 ayat (3)', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Pasal 30 ayat (1)', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Pasal 27 ayat (1)', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pasal 34', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Pasal 28E ayat (3)', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Masa jabatan Presiden dan Wakil Presiden adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 24);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '4 tahun', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '5 tahun tanpa batas', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '7 tahun', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '6 tahun dan dapat dipilih kembali', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '5 tahun dan dapat dipilih kembali satu kali', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Tokoh yang pertama kali mengusulkan nama ''Pancasila'' pada sidang BPUPKI adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 25);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Soepomo', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Ir. Soekarno', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Ki Hajar Dewantara', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mohammad Hatta', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mohammad Yamin', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Gratifikasi wajib dilaporkan kepada KPK paling lambat ... hari kerja sejak diterima.', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 26);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '14', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '90', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '60', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '7', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '30', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Contoh penerapan sila kedua Pancasila adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 27);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Rajin beribadah', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Memakai produk lokal', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengikuti pemilu', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menghormati hak asasi orang lain', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Membayar pajak', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Nilai dasar ASN ''BerAKHLAK'' huruf A pertama berarti...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 28);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Antusias', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Amanah', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Adaptif', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Akuntabel', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Aktif', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Kebijakan politik luar negeri Indonesia menganut prinsip...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 29);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Isolasionis', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Netral mutlak', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Non-blok pasif', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pro-barat', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Bebas aktif', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TWK';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Rumusan dasar negara yang disepakati Panitia Sembilan dikenal dengan nama...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 30);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Sumpah Pemuda', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Trikora', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Dekrit Presiden', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Piagam Jakarta', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Maklumat X', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, '5 pekerja menyelesaikan proyek dalam 21 hari. Jika pekerja ditambah menjadi 15 orang, proyek selesai dalam ... hari', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 31);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '17', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '6', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '4', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '12', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '7', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 9, 13, 17, 21, 25, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 32);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '28', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '31', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '39', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '32', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '29', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Nilai 4 ujian Rina: 87, 90, 68, 84. Agar rata-rata 5 ujian menjadi 89, nilai ujian ke-5 harus...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 33);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '134', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '104', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '116', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '98', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '128', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Nilai 4 ujian Rina: 74, 87, 75, 66. Agar rata-rata 5 ujian menjadi 78, nilai ujian ke-5 harus...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 34);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '93', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '113', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '103', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '83', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '88', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'AIR : HAUS = MAKANAN : ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 35);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Nasi', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Piring', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Lapar', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Kenyang', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Dapur', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 3, 4, 7, 12, 19, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 36);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '30', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '33', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '28', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '27', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '25', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Perbandingan uang A dan B adalah 3 : 3. Jika uang A Rp12.000, uang B adalah Rp...000', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 37);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '17', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '9', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '11', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '14', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '12', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Harga sebuah buku Rp150.000. Mendapat diskon 20%, harga yang dibayar adalah Rp...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 38);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '126.000', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '180.000', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '108.000', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '120.000', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '138.000', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Jika semua pegawai teladan rajin, dan sebagian pegawai rajin mendapat bonus, maka kesimpulan yang tepat adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 39);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Semua pegawai teladan mendapat bonus', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Sebagian pegawai teladan pasti mendapat bonus', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Tidak dapat ditarik kesimpulan yang pasti tentang bonus pegawai teladan', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Semua pegawai rajin adalah pegawai teladan', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Tidak ada pegawai teladan yang mendapat bonus', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, '20% dari 240 adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 40);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '45', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '48', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '51', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '50', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '47', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Sinonim kata KONTEMPORER adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 41);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Masa kini', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Sementara', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Abadi', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Klasik', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Kuno', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Mobil melaju 70 km/jam selama 3 jam. Jarak yang ditempuh adalah ... km', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 42);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '199', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '210', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '265', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '320', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '243', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Antonim kata SPORADIS adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 43);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Kontinu', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Acak', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Jarang', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Langka', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Tersebar', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Perbandingan uang A dan B adalah 4 : 5. Jika uang A Rp36.000, uang B adalah Rp...000', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 44);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '46', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '42', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '44', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '45', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '43', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, '4 pekerja menyelesaikan proyek dalam 15 hari. Jika pekerja ditambah menjadi 12 orang, proyek selesai dalam ... hari', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 45);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '4', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '15', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '10', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '7', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '5', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 6, 11, 16, 21, 26, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 46);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '32', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '31', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '34', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '33', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '28', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 7, 13, 19, 25, 31, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 47);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '47', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '34', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '38', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '37', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '36', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Antonim kata PROGRESIF adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 48);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Dinamis', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Agresif', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Inovatif', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Regresif', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Represif', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'DOKTER : STETOSKOP = PETANI : ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 49);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Kerbau', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Sawah', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Pupuk', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Padi', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Cangkul', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 2, 3, 6, 11, 18, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 50);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '26', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '37', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '28', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '25', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '27', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 4, 8, 16, 32, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 51);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '76', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '84', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '72', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '104', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '64', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 2, 4, 8, 16, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 52);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '29', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '34', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '32', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '33', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '35', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Harga sebuah buku Rp50.000. Mendapat diskon 25%, harga yang dibayar adalah Rp...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 53);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '42.500', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '37.500', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '36.500', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '39.500', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '40.500', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, '20% dari 340 adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 54);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '76', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '80', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '108', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '60', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '68', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Harga sebuah buku Rp160.000. Mendapat diskon 20%, harga yang dibayar adalah Rp...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 55);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '128.000', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '149.000', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '142.000', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '198.000', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '135.000', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Sinonim kata EKSPLISIT adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 56);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Tersurat', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Rahasia', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Tersirat', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Ringkas', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Samar', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Lanjutan deret: 2, 6, 18, 54, ...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 57);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '162', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '171', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '207', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '135', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '144', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Jika 4x + 16 = 52, maka nilai x adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 58);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '14', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '8', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '9', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '6', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '12', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Antonim kata ABSTRAK adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 59);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Nisbi', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Konkret', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Khayal', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Semu', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Maya', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Sinonim kata FRIKSI adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 60);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Persatuan', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Perdamaian', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Gesekan halus', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Kesepakatan', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Perpecahan', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Mobil melaju 60 km/jam selama 3 jam. Jarak yang ditempuh adalah ... km', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 61);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '270', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '189', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '180', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '153', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '162', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Perhatikan pola gambar di atas. Gambar yang tepat untuk mengisi tanda tanya adalah...', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1NDAiIGhlaWdodD0iMTIwIj48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIDApIj48cmVjdCB4PSIyIiB5PSIyIiB3aWR0aD0iMTE2IiBoZWlnaHQ9IjExNiIgcng9IjEwIiBmaWxsPSIjZmZmIiBzdHJva2U9IiMwQjE1MzAiIHN0cm9rZS13aWR0aD0iMiIvPjxnIHRyYW5zZm9ybT0icm90YXRlKDAgNjAgNjApIj48bGluZSB4MT0iNjAiIHkxPSI5MiIgeDI9IjYwIiB5Mj0iMzAiIHN0cm9rZT0iIzFFNEZEOCIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNNjAgMjAgTDgwIDQ0IEw0MCA0NFoiIGZpbGw9IiMxRTRGRDgiLz48L2c+PC9nPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE0MCAwKSI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjExNiIgaGVpZ2h0PSIxMTYiIHJ4PSIxMCIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMEIxNTMwIiBzdHJva2Utd2lkdGg9IjIiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSg0NSA2MCA2MCkiPjxsaW5lIHgxPSI2MCIgeTE9IjkyIiB4Mj0iNjAiIHkyPSIzMCIgc3Ryb2tlPSIjMUU0RkQ4IiBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik02MCAyMCBMODAgNDQgTDQwIDQ0WiIgZmlsbD0iIzFFNEZEOCIvPjwvZz48L2c+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjgwIDApIj48cmVjdCB4PSIyIiB5PSIyIiB3aWR0aD0iMTE2IiBoZWlnaHQ9IjExNiIgcng9IjEwIiBmaWxsPSIjZmZmIiBzdHJva2U9IiMwQjE1MzAiIHN0cm9rZS13aWR0aD0iMiIvPjxnIHRyYW5zZm9ybT0icm90YXRlKDkwIDYwIDYwKSI+PGxpbmUgeDE9IjYwIiB5MT0iOTIiIHgyPSI2MCIgeTI9IjMwIiBzdHJva2U9IiMxRTRGRDgiIHN0cm9rZS13aWR0aD0iOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTYwIDIwIEw4MCA0NCBMNDAgNDRaIiBmaWxsPSIjMUU0RkQ4Ii8+PC9nPjwvZz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg0MjAgMCkiPjxyZWN0IHg9IjIiIHk9IjIiIHdpZHRoPSIxMTYiIGhlaWdodD0iMTE2IiByeD0iMTAiIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzBCMTUzMCIgc3Ryb2tlLXdpZHRoPSIyIi8+PHRleHQgeD0iNjAiIHk9Ijc4IiBmb250LXNpemU9IjUyIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtd2VpZ2h0PSJib2xkIiBmaWxsPSIjRTU0ODREIj4/PC90ZXh0PjwvZz48L3N2Zz4=', 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 62);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiB2aWV3Qm94PSIwIDAgMTIwIDEyMCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjExNiIgaGVpZ2h0PSIxMTYiIHJ4PSIxMCIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMEIxNTMwIiBzdHJva2Utd2lkdGg9IjIiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgxODAgNjAgNjApIj48bGluZSB4MT0iNjAiIHkxPSI5MiIgeDI9IjYwIiB5Mj0iMzAiIHN0cm9rZT0iIzFFNEZEOCIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNNjAgMjAgTDgwIDQ0IEw0MCA0NFoiIGZpbGw9IiMxRTRGRDgiLz48L2c+PC9zdmc+', 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiB2aWV3Qm94PSIwIDAgMTIwIDEyMCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjExNiIgaGVpZ2h0PSIxMTYiIHJ4PSIxMCIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMEIxNTMwIiBzdHJva2Utd2lkdGg9IjIiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgxMzUgNjAgNjApIj48bGluZSB4MT0iNjAiIHkxPSI5MiIgeDI9IjYwIiB5Mj0iMzAiIHN0cm9rZT0iIzFFNEZEOCIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNNjAgMjAgTDgwIDQ0IEw0MCA0NFoiIGZpbGw9IiMxRTRGRDgiLz48L2c+PC9zdmc+', 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiB2aWV3Qm94PSIwIDAgMTIwIDEyMCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjExNiIgaGVpZ2h0PSIxMTYiIHJ4PSIxMCIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMEIxNTMwIiBzdHJva2Utd2lkdGg9IjIiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSg0NSA2MCA2MCkiPjxsaW5lIHgxPSI2MCIgeTE9IjkyIiB4Mj0iNjAiIHkyPSIzMCIgc3Ryb2tlPSIjMUU0RkQ4IiBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwYXRoIGQ9Ik02MCAyMCBMODAgNDQgTDQwIDQ0WiIgZmlsbD0iIzFFNEZEOCIvPjwvZz48L3N2Zz4=', 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMjAiIGhlaWdodD0iMTIwIiB2aWV3Qm94PSIwIDAgMTIwIDEyMCI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjExNiIgaGVpZ2h0PSIxMTYiIHJ4PSIxMCIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMEIxNTMwIiBzdHJva2Utd2lkdGg9IjIiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgyNzAgNjAgNjApIj48bGluZSB4MT0iNjAiIHkxPSI5MiIgeDI9IjYwIiB5Mj0iMzAiIHN0cm9rZT0iIzFFNEZEOCIgc3Ryb2tlLXdpZHRoPSI4IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cGF0aCBkPSJNNjAgMjAgTDgwIDQ0IEw0MCA0NFoiIGZpbGw9IiMxRTRGRDgiLz48L2c+PC9zdmc+', 0, 4);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Jumlah kotak yang diarsir mengikuti pola tertentu. Gambar keempat seharusnya memiliki berapa kotak terarsir?', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1NDAiIGhlaWdodD0iMTIwIj48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIDApIj48cmVjdCB4PSIyIiB5PSIyIiB3aWR0aD0iMTE2IiBoZWlnaHQ9IjExNiIgcng9IjEwIiBmaWxsPSIjZmZmIiBzdHJva2U9IiMwQjE1MzAiIHN0cm9rZS13aWR0aD0iMiIvPjxyZWN0IHg9IjE1IiB5PSIxNSIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjMUU0RkQ4IiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSI0NiIgeT0iMTUiIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iI0VFRjNGRiIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iNzciIHk9IjE1IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiNFRUYzRkYiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9IjE1IiB5PSI0NiIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjRUVGM0ZGIiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSI0NiIgeT0iNDYiIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iI0VFRjNGRiIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iNzciIHk9IjQ2IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiNFRUYzRkYiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9IjE1IiB5PSI3NyIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjRUVGM0ZGIiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSI0NiIgeT0iNzciIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iI0VFRjNGRiIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iNzciIHk9Ijc3IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiNFRUYzRkYiIHN0cm9rZT0iIzBCMTUzMCIvPjwvZz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxNDAgMCkiPjxyZWN0IHg9IjIiIHk9IjIiIHdpZHRoPSIxMTYiIGhlaWdodD0iMTE2IiByeD0iMTAiIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzBCMTUzMCIgc3Ryb2tlLXdpZHRoPSIyIi8+PHJlY3QgeD0iMTUiIHk9IjE1IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiMxRTRGRDgiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9IjQ2IiB5PSIxNSIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjMUU0RkQ4IiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSI3NyIgeT0iMTUiIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iIzFFNEZEOCIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iMTUiIHk9IjQ2IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiNFRUYzRkYiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9IjQ2IiB5PSI0NiIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjRUVGM0ZGIiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSI3NyIgeT0iNDYiIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iI0VFRjNGRiIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iMTUiIHk9Ijc3IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiNFRUYzRkYiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9IjQ2IiB5PSI3NyIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjRUVGM0ZGIiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSI3NyIgeT0iNzciIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iI0VFRjNGRiIgc3Ryb2tlPSIjMEIxNTMwIi8+PC9nPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDI4MCAwKSI+PHJlY3QgeD0iMiIgeT0iMiIgd2lkdGg9IjExNiIgaGVpZ2h0PSIxMTYiIHJ4PSIxMCIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjMEIxNTMwIiBzdHJva2Utd2lkdGg9IjIiLz48cmVjdCB4PSIxNSIgeT0iMTUiIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iIzFFNEZEOCIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iNDYiIHk9IjE1IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiMxRTRGRDgiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9Ijc3IiB5PSIxNSIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjMUU0RkQ4IiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSIxNSIgeT0iNDYiIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iIzFFNEZEOCIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iNDYiIHk9IjQ2IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiMxRTRGRDgiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9Ijc3IiB5PSI0NiIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjRUVGM0ZGIiBzdHJva2U9IiMwQjE1MzAiLz48cmVjdCB4PSIxNSIgeT0iNzciIHdpZHRoPSIyOCIgaGVpZ2h0PSIyOCIgZmlsbD0iI0VFRjNGRiIgc3Ryb2tlPSIjMEIxNTMwIi8+PHJlY3QgeD0iNDYiIHk9Ijc3IiB3aWR0aD0iMjgiIGhlaWdodD0iMjgiIGZpbGw9IiNFRUYzRkYiIHN0cm9rZT0iIzBCMTUzMCIvPjxyZWN0IHg9Ijc3IiB5PSI3NyIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiBmaWxsPSIjRUVGM0ZGIiBzdHJva2U9IiMwQjE1MzAiLz48L2c+PGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNDIwIDApIj48cmVjdCB4PSIyIiB5PSIyIiB3aWR0aD0iMTE2IiBoZWlnaHQ9IjExNiIgcng9IjEwIiBmaWxsPSIjZmZmIiBzdHJva2U9IiMwQjE1MzAiIHN0cm9rZS13aWR0aD0iMiIvPjx0ZXh0IHg9IjYwIiB5PSI3OCIgZm9udC1zaXplPSI1MiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXdlaWdodD0iYm9sZCIgZmlsbD0iI0U1NDg0RCI+PzwvdGV4dD48L2c+PC9zdmc+', 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 63);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '6 kotak', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '7 kotak', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '8 kotak', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '9 kotak', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '5 kotak', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Diagram di atas menunjukkan penjualan sebuah toko (dalam unit). Rata-rata penjualan per bulan adalah...', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMjQwIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI0MCIgZmlsbD0iI2ZmZiIvPjx0ZXh0IHg9IjIwMCIgeT0iMjIiIGZvbnQtc2l6ZT0iMTUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiPlBlbmp1YWxhbiBKYW51YXJp4oCTQXByaWw8L3RleHQ+PGxpbmUgeDE9IjQwIiB5MT0iMjAwIiB4Mj0iMzgwIiB5Mj0iMjAwIiBzdHJva2U9IiMwQjE1MzAiIHN0cm9rZS13aWR0aD0iMiIvPjxyZWN0IHg9IjYwIiB5PSIxMzAiIHdpZHRoPSI1MCIgaGVpZ2h0PSI3MCIgcng9IjQiIGZpbGw9IiMxRTRGRDgiLz48dGV4dCB4PSI4NSIgeT0iMTI0IiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtd2VpZ2h0PSJib2xkIj4yMDwvdGV4dD48dGV4dCB4PSI4NSIgeT0iMjIwIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiPkphbjwvdGV4dD48cmVjdCB4PSIxNDAiIHk9Ijc3LjUiIHdpZHRoPSI1MCIgaGVpZ2h0PSIxMjIuNSIgcng9IjQiIGZpbGw9IiMxRTRGRDgiLz48dGV4dCB4PSIxNjUiIHk9IjcxLjUiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiPjM1PC90ZXh0Pjx0ZXh0IHg9IjE2NSIgeT0iMjIwIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiPkZlYjwvdGV4dD48cmVjdCB4PSIyMjAiIHk9Ijk1IiB3aWR0aD0iNTAiIGhlaWdodD0iMTA1IiByeD0iNCIgZmlsbD0iIzFFNEZEOCIvPjx0ZXh0IHg9IjI0NSIgeT0iODkiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiPjMwPC90ZXh0Pjx0ZXh0IHg9IjI0NSIgeT0iMjIwIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiPk1hcjwvdGV4dD48cmVjdCB4PSIzMDAiIHk9IjQyLjUiIHdpZHRoPSI1MCIgaGVpZ2h0PSIxNTcuNSIgcng9IjQiIGZpbGw9IiMxRTRGRDgiLz48dGV4dCB4PSIzMjUiIHk9IjM2LjUiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC13ZWlnaHQ9ImJvbGQiPjQ1PC90ZXh0Pjx0ZXh0IHg9IjMyNSIgeT0iMjIwIiBmb250LXNpemU9IjE0IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmb250LWZhbWlseT0iQXJpYWwiPkFwcjwvdGV4dD48L3N2Zz4=', 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 64);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '30,5 unit', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '32,5 unit', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '35 unit', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '27,5 unit', null, 0, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '40 unit', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TIU';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, '40% dari 400 adalah...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 65);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', '152', null, 0, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', '184', null, 0, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', '240', null, 0, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', '160', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', '144', null, 0, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda kurang memahami instruksi atasan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 66);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menunggu atasan menjelaskan lagi', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Bertanya ke rekan', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengerjakan sesuai tebakan', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Tidak mengerjakan', null, 1, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Segera bertanya untuk memastikan', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Rekan kerja Anda sering terlambat sehingga menghambat tim. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 67);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menyindirnya di depan tim', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mengingatkan secara singkat', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengajaknya bicara baik-baik dan mencari solusi bersama', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Melaporkan ke atasan', null, 3, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Membiarkannya', null, 2, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Target kerja tim tidak tercapai. Sebagai anggota, Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 68);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menyalahkan anggota lain', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menyalahkan kondisi', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menunggu arahan atasan', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mengevaluasi bersama dan menyusun perbaikan', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Memperbaiki bagian pekerjaan sendiri', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Kebijakan baru kantor merugikan kenyamanan Anda. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 69);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menolak menjalankan', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menjalankannya', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menjalankannya sambil memberi masukan resmi', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Bertanya alasan kebijakan', null, 3, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menjalankan setengah hati', null, 2, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ada prosedur kerja yang menurut Anda kurang efisien. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 70);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menyusun usulan perbaikan kepada atasan', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mendiskusikannya dengan rekan', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Melanggar prosedur', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Tetap menjalankan saja', null, 3, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mengeluh ke rekan', null, 2, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Atasan jarang memberi apresiasi. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 71);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Memotivasi diri sendiri', null, 4, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Malas bekerja', null, 1, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengurangi usaha', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Tetap bekerja optimal karena tanggung jawab', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Bekerja sesuai standar minimum', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Atasan meminta Anda mengubah data agar laporan terlihat baik. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 72);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Meminta perintah tertulis', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menyarankan cara jujur lain', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengubahnya sesuai permintaan', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mengubah sedikit', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menolak dengan sopan dan menjelaskan risikonya', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda menemukan kesalahan pada laporan yang sudah Anda serahkan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 73);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menyembunyikannya', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Diam karena malu', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Segera melapor dan memperbaikinya', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Memperbaiki di laporan berikutnya', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menunggu ada yang menyadari', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Atasan memberi tugas mendadak saat Anda hampir pulang. Sikap Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 74);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menyelesaikan tugas tersebut dengan sungguh-sungguh', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menanyakan apakah bisa dikerjakan besok', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Meminta rekan lain mengerjakan', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mengerjakan sebagian lalu lanjut besok pagi', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menolak karena jam kerja selesai', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda ditempatkan di daerah terpencil. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 75);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengajukan keberatan', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Bertanya alasan penempatan', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengundurkan diri', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menerima dan bertekad memberi kontribusi terbaik', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menerima sambil berharap segera dipindah', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Terdapat antrean panjang di loket pelayanan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 76);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mempercepat pelayanan', null, 4, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Meminta warga bersabar', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengusulkan sistem antrean yang lebih efektif', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Istirahat dahulu', null, 1, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Melayani seperti biasa', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Rekan meminta Anda menandatangani daftar hadir untuknya. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 77);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menolak dengan halus', null, 4, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menandatangani sekali saja', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menyarankan ia izin ke atasan', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menolak dan mengingatkan soal kejujuran', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menandatanganinya', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda bekerja dengan tim lintas generasi. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 78);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Bekerja sesuai porsi', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Lebih nyaman dengan yang sebaya', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menghargai perbedaan dan saling belajar', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menyesuaikan gaya komunikasi', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menganggap generasi lain kurang paham', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Masyarakat memberi saran pelayanan lewat media sosial. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 79);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengabaikannya', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Membalas dengan defensif', null, 1, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mencatat sarannya', null, 4, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Membaca saja', null, 3, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menanggapi positif dan meneruskan ke unit terkait', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda gagal dalam seleksi promosi. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 80);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Merasa kecewa sementara', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mengevaluasi diri dan meningkatkan kompetensi', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menurunkan semangat kerja', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menganggap seleksi tidak adil', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menerima dengan lapang dada', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda mendapat kesempatan pelatihan di luar jam kerja. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 81);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengikuti dengan antusias untuk pengembangan diri', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mengikuti jika tidak bentrok', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengikuti karena diwajibkan', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mencari alasan untuk absen', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menolak', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda memiliki ide inovasi layanan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 82);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menunggu orang lain mengusulkan', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Melupakannya', null, 1, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menyimpan dulu sampai yakin', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menyusun konsep dan mengusulkannya', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mendiskusikan dengan atasan secara lisan', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Rekan menyebarkan ujaran kebencian bernuansa SARA. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 83);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menganggap bercanda', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Keluar dari percakapan', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menegur dan mengingatkan dampak hukumnya', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Tidak menanggapi', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Ikut menanggapi', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Rekan kerja meminta bantuan saat Anda sibuk. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 84);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menolak', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Memberi saran singkat', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Memintanya menunggu', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menyarankan ia ke orang lain', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Membantu setelah menata waktu pekerjaan sendiri', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda diberi hadiah oleh pihak yang sedang Anda layani urusannya. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 85);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menerima jika nilainya kecil', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menerima lalu melaporkannya', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menerima dan menyimpannya', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menolak dengan sopan dan menjelaskan aturan', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menolak tanpa penjelasan', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda melihat rekan memakai fasilitas kantor untuk usaha pribadi. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 86);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Melaporkan tanpa bicara dulu', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menegurnya baik-baik', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Ikut memanfaatkannya', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Pura-pura tidak tahu', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mengingatkan secara tidak langsung', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ada rekan baru dari suku berbeda di tim Anda. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 87);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menunggu ia mendekat dulu', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menjaga jarak', null, 1, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menyambut dan membantunya beradaptasi', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Berinteraksi seperlunya', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Bersikap ramah sewajarnya', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Kantor menerapkan aplikasi baru yang belum Anda kuasai. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 88);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengeluh karena merepotkan', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menunggu pelatihan resmi', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Tetap memakai cara lama', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mempelajarinya secara aktif dan berlatih', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Bertanya kepada rekan saat perlu', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda diminta memimpin proyek yang belum pernah Anda tangani. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 89);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengusulkan orang lain', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Ragu namun tetap mencoba', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menerima dan mempersiapkan diri dengan belajar', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menerima dengan meminta pendampingan', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menolak', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Atasan memberi kritik tajam atas hasil kerja Anda. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 90);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Diam saja', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Tersinggung', null, 1, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Membela diri', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menjadikannya bahan evaluasi untuk perbaikan', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menerima dan bertanya detailnya', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Saat bekerja, ponsel Anda terus berbunyi karena urusan pribadi. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 91);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Lebih fokus ke ponsel', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mengaktifkan mode senyap sesekali', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Membatasi dan menanganinya saat istirahat', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Membalas sambil bekerja', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Membalas pesan penting saja', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ide Anda ditolak dalam rapat. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 92);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Diam saja', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Meminta masukan agar ide diperbaiki', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Kecewa namun tetap ikut', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Tidak mau berkontribusi lagi', null, 1, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menerima dan mendukung keputusan bersama', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda ditegur karena kesalahan rekan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 93);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menerima lalu membicarakan dengan rekan', null, 4, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menjelaskan secara objektif tanpa menyalahkan', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menyalahkan rekan di depan atasan', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Marah', null, 1, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Diam saja', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda bertugas di daerah dengan adat berbeda. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 94);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mempelajari dan menghormati adat setempat', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menyesuaikan seperlunya', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Bersikap biasa saja', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menganggap adat itu kuno', null, 1, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Tetap dengan kebiasaan sendiri', null, 2, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Pekerjaan menumpuk dengan tenggat bersamaan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 95);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Panik dan menunda', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Lembur tanpa rencana', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Meminta perpanjangan semua tenggat', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Membuat skala prioritas dan mengerjakannya', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mengerjakan yang paling mudah dulu', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Fasilitas kantor sering rusak karena tidak dirawat. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 96);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Memakai seadanya', null, 3, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Melaporkan kerusakan ke bagian umum', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengusulkan jadwal perawatan dan ikut menjaga', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menghindari fasilitas itu', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Membiarkan saja', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda diminta mempresentasikan hasil kerja di depan pimpinan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 97);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mempersiapkan materi dengan matang', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Berlatih sebentar', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Presentasi seadanya', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Meminta rekan menggantikan', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menolak', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Hasil kerja Anda dipuji, padahal dibantu rekan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 98);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengklaim sebagai hasil sendiri', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menerima pujian itu', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menyampaikan bahwa itu hasil kerja bersama', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Berterima kasih pada rekan secara pribadi', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Diam saja', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ada informasi hoaks beredar di grup kantor. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 99);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengingatkan agar tidak disebarkan', null, 4, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Ikut membaca saja', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Meluruskan dengan data yang valid secara santun', null, 5, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mengabaikannya', null, 3, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Ikut menyebarkannya', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ada tugas yang di luar uraian jabatan Anda. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 100);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Membantu selama sesuai kemampuan dan aturan', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Bertanya dulu kepada atasan', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mengerjakan dengan terpaksa', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menolak', null, 1, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mengerjakan jika diperintah tertulis', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Bencana terjadi di sekitar kantor dan butuh relawan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 101);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Tidak peduli', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Aktif ikut membantu sesuai kemampuan', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menunggu ada instruksi', null, 2, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Membantu menyebarkan informasi', null, 3, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Memberi donasi', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Dua rekan Anda berselisih. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 102);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menjadi penengah secara netral', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Melaporkan ke atasan', null, 3, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Menyarankan mereka bicara langsung', null, 4, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Tidak ikut campur', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Memihak yang lebih dekat', null, 1, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Warga lansia kesulitan mengisi formulir online. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 103);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Membantunya langsung hingga selesai', null, 5, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Membiarkannya', null, 1, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Meminta ia membawa keluarga', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Memberi panduan cara mengisi', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menyuruh datang lain waktu', null, 2, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Tim Anda diminta menggunakan sistem digital untuk pelayanan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 104);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menolak', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menunda penggunaannya', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Mempelajari untuk diri sendiri', null, 4, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mendukung dan membantu rekan yang kesulitan', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mengikuti seadanya', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Ada rekan yang dikucilkan karena perbedaan agama. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 105);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Ikut mengucilkan', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Tetap berteman dengannya', null, 4, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Bersikap netral', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mengikuti suasana tim', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Merangkul dan mengajak tim bersikap adil', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Jaringan internet kantor mati saat tenggat laporan. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 106);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Menunggu jaringan pulih', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mencari alternatif agar laporan tetap terkirim', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Membiarkan laporan terlambat', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Melapor ke atasan dan menunggu', null, 3, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Mengerjakan offline lalu mengirim nanti', null, 4, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda dipercaya memegang data rahasia. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 107);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Membicarakannya sekilas', null, 2, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Menyebarkannya', null, 1, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Hanya membaginya pada atasan', null, 4, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Menjaga kerahasiaan sesuai aturan', null, 5, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Membahasnya dengan rekan dekat', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Seorang warga marah-marah saat dilayani. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 108);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Meminta maaf dan menjelaskan prosedur', null, 4, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mendengarkan dengan tenang lalu membantu solusinya', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Membalas dengan nada tinggi', null, 1, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mengalihkan ke petugas lain', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Meminta ia menunggu hingga tenang', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Tugas kelompok Anda dikerjakan sendirian oleh satu orang. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 109);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Bersyukur tidak repot', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mengajak pembagian tugas yang adil', null, 5, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Membantu bagian yang belum selesai', null, 4, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Membiarkan karena ia mau', null, 2, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menawarkan bantuan sekali', null, 3, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
  select id into v_cat from public.question_categories where code = 'TKP';
  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)
  values (v_cat, 'Anda menerima keluhan yang bukan wewenang unit Anda. Anda...', null, 'medium', true) returning id into v_q;
  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, 110);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'A', 'Mengabaikan keluhan', null, 1, 1);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'B', 'Mengatakan bukan urusan Anda', null, 2, 2);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'C', 'Meminta warga mencari sendiri', null, 3, 3);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'D', 'Mencatat dan meneruskannya', null, 4, 4);
  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, 'E', 'Menjelaskan dan mengarahkan ke unit yang tepat', null, 5, 5);
  insert into public.question_explanations (question_id, explanation) values (v_q, '');
end $$;
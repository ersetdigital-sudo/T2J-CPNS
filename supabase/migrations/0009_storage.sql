-- Storage bucket for question/option media (public read, admin write).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'question-media',
  'question-media',
  true,
  5242880, -- 5 MB
  array['image/png','image/jpeg','image/webp','image/gif','image/svg+xml']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public read
drop policy if exists "question_media_read" on storage.objects;
create policy "question_media_read" on storage.objects
  for select to public
  using (bucket_id = 'question-media');

-- Admin write (questions.manage)
drop policy if exists "question_media_insert" on storage.objects;
create policy "question_media_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'question-media' and public.has_permission('questions.manage'));

drop policy if exists "question_media_update" on storage.objects;
create policy "question_media_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'question-media' and public.has_permission('questions.manage'))
  with check (bucket_id = 'question-media' and public.has_permission('questions.manage'));

drop policy if exists "question_media_delete" on storage.objects;
create policy "question_media_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'question-media' and public.has_permission('questions.manage'));
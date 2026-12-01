-- Scheduled publishing.
-- `status = 'published'` + `publish_at` in the future => not visible to participants yet.

alter table public.exam_packages
  add column if not exists publish_at timestamptz;

comment on column public.exam_packages.publish_at is
  'Waktu mulai tayang. NULL = tayang segera setelah status published.';

create index if not exists exam_packages_publish_at_idx
  on public.exam_packages (publish_at)
  where status = 'published';

-- Participants only see published packages whose schedule has arrived.
drop policy if exists packages_select_published on public.exam_packages;
create policy packages_select_published on public.exam_packages
  for select to public
  using (
    status = 'published'
    and (publish_at is null or publish_at <= now())
  );
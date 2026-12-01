-- Bootstrap: promote the first admin account to 'owner'.
-- Run once after creating the admin auth user.
insert into public.admin_roles (user_id, role)
select id, 'owner'::public.admin_role
from auth.users
where email = 'admin@skdready.local'
on conflict (user_id) do update set role = 'owner';

select u.email, ar.role
from public.admin_roles ar
join auth.users u on u.id = ar.user_id;
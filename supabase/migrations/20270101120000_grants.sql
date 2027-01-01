-- Table privileges for the API roles.
-- Row level security decides WHICH rows each role sees, but the role also
-- needs the basic table privilege, and new Supabase projects do not grant it.

grant select on categories, menu_items to anon;
grant select, insert, update, delete on categories, menu_items to authenticated;

-- OPTIONAL sample data. First sign up in the app and create your restaurant, then run this
-- to add clearly-labelled sample dishes to your first restaurant.
with r as (select id from restaurants order by created_at limit 1), c as (
  insert into categories (restaurant_id, name) select id, 'Sample mains' from r returning id, restaurant_id)
insert into products (restaurant_id, category_id, name, description, price)
select restaurant_id, id, v.n, v.d, v.p from c, (values ('Sample burger','Sample dish – replace me',16),('Sample pizza','Sample dish – replace me',21)) v(n,d,p);

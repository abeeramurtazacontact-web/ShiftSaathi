-- Migration 0003: SECURITY DEFINER public aggregate functions for quotes
-- Raw quotes remain locked to admins. Public callers only see trimmed stats when count >= 5.

create or replace function public.quote_stats(
  p_from text,
  p_to text,
  p_home_size text default null
)
returns table (
  quote_count integer,
  median_pkr integer,
  p25_pkr integer,
  p75_pkr integer,
  latest_month text
)
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select q.price_pkr::numeric as price, q.month
    from public.quotes q
    where q.status = 'approved'
      and lower(q.city_from) = lower(trim(p_from))
      and lower(q.city_to) = lower(trim(p_to))
      and (p_home_size is null or q.home_size = p_home_size)
  ),
  bounds as (
    select
      count(*)::int as raw_count,
      percentile_cont(0.25) within group (order by price) as q1,
      percentile_cont(0.75) within group (order by price) as q3
    from base
  ),
  trimmed as (
    select b.price, b.month
    from base b
    cross join bounds bd
    where bd.raw_count >= 5
      and (
        -- IQR fence trimming (only applies when spread > 0)
        bd.q3 = bd.q1
        or (
          b.price >= (bd.q1 - 1.5 * (bd.q3 - bd.q1))
          and b.price <= (bd.q3 + 1.5 * (bd.q3 - bd.q1))
        )
      )
  ),
  agg as (
    select
      count(*)::int as trimmed_count,
      round(percentile_cont(0.50) within group (order by price))::int as median_pkr,
      round(percentile_cont(0.25) within group (order by price))::int as p25_pkr,
      round(percentile_cont(0.75) within group (order by price))::int as p75_pkr,
      max(month) as latest_month
    from trimmed
  )
  select
    case when agg.trimmed_count >= 5 then agg.trimmed_count else 0 end as quote_count,
    case when agg.trimmed_count >= 5 then agg.median_pkr else null end as median_pkr,
    case when agg.trimmed_count >= 5 then agg.p25_pkr else null end as p25_pkr,
    case when agg.trimmed_count >= 5 then agg.p75_pkr else null end as p75_pkr,
    case when agg.trimmed_count >= 5 then agg.latest_month else null end as latest_month
  from agg;
$$;

revoke all on function public.quote_stats(text, text, text) from public;
grant execute on function public.quote_stats(text, text, text) to anon, authenticated;

-- Route-level counts used only by sitemap.xml and /cost/[slug] indexability gating.
create or replace function public.route_quote_counts()
returns table (
  city_from text,
  city_to text,
  quote_count integer,
  latest_month text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    q.city_from,
    q.city_to,
    count(*)::int as quote_count,
    max(q.month) as latest_month
  from public.quotes q
  where q.status = 'approved'
  group by q.city_from, q.city_to
  having count(*) >= 5
  order by count(*) desc
  limit 200;
$$;

revoke all on function public.route_quote_counts() from public;
grant execute on function public.route_quote_counts() to anon, authenticated;

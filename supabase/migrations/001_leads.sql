begin;

create table public.leads (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 name text not null check (char_length(trim(name)) between 1 and 100),
 phone text not null check (phone ~ '^[+][1-9][0-9]{5,14}$' and
 (phone not like '+91%' or phone ~ '^[+]91[6-9][0-9]{9}$')),
 requirement text not null check (requirement in (
 'Custom Software','Showroom Software','School ERP','HRMS Software','Hospital Software','Medical Shop Software','Hotel Software','Real Estate Software',
 'Website Development','App Development','AI Automation','WhatsApp CRM','Digital Marketing','Meta Ad Campaigns','Qualified Leads','Bulk Messaging','Graphic Design','Interior Design','Other'
 )),
 other_details text,
 source_page text not null check (source_page like '/%' and length(source_page)<=256),
 utm_source text check(length(utm_source)<=160),
 utm_medium text check(length(utm_medium)<=160),
 utm_campaign text check(length(utm_campaign)<=160),
 status text not null default 'new' check (status in ('new','contacted','won','lost')),
 notes text not null default '' check(length(notes)<=4000),
 check ((requirement='Other' and other_details is not null and length(trim(other_details)) between 1 and 240)
 or (requirement<>'Other' and other_details is null))
);
create index leads_recent on public.leads(created_at desc,id desc);
create index leads_status_recent on public.leads(status,created_at desc,id desc);
create index leads_phone on public.leads(phone);
alter table public.leads enable row level security;
revoke all on public.leads from public, anon, authenticated;
grant select,insert,update on public.leads to service_role;

-- Shared across all function instances. Only the server knows the HMAC key.
create table public.enquiry_limits (
 bucket text primary key,
 expires_at timestamptz not null,
 hits integer not null
);
create index limits_expiry on public.enquiry_limits(expires_at);
alter table public.enquiry_limits enable row level security;
revoke all on public.enquiry_limits from public, anon, authenticated;
grant select,insert,update,delete on public.enquiry_limits to service_role;

create function public.take_slot(identifier text, maximum integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare current_hits integer;
begin
 insert into public.enquiry_limits as r (bucket,expires_at,hits)
 values (identifier,now()+interval '15 minutes',1)
 on conflict (bucket) do update set
 hits=case when r.expires_at<=now() then 1 else r.hits+1 end,
 expires_at=case when r.expires_at<=now() then excluded.expires_at else r.expires_at end
 returning hits into current_hits;
 return current_hits<=maximum;
end;
$$;

create function public.save_enquiry(payload jsonb, network_key text, phone_key text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 delete from public.enquiry_limits where expires_at<=now();
 if not public.take_slot(network_key,case when network_key='shared' then 100 else 8 end)
 then return false; end if;
 if not public.take_slot(phone_key,3) then return false; end if;
 insert into public.leads(name,phone,requirement,other_details,source_page,utm_source,utm_medium,utm_campaign)
 values(payload->>'name',payload->>'phone',payload->>'requirement',payload->>'other_details',payload->>'source_page',
 payload->>'utm_source',payload->>'utm_medium',payload->>'utm_campaign');
 return true;
end;
$$;
revoke execute on function public.take_slot(text,integer),public.save_enquiry(jsonb,text,text) from public,anon,authenticated;
grant execute on function public.take_slot(text,integer),public.save_enquiry(jsonb,text,text) to service_role;
-- Keep search terms (which can include personal data) out of request URLs.
create function public.search_leads(term text, filter_status text, page_number integer)
returns jsonb language sql stable security invoker set search_path='' as $$
 with matches as (
   select l.* from public.leads l
   where (filter_status='' or l.status=filter_status)
     and (term='' or strpos(lower(concat_ws(' ',l.name,l.requirement,l.other_details,l.notes)),lower(term))>0
       or (term ~ '^[+()0-9 .-]*[0-9][+()0-9 .-]*$'
           and strpos(l.phone,regexp_replace(term,'[^0-9]','','g'))>0))
 ), portion as (
   select * from matches order by created_at desc,id desc limit 25 offset page_number * 25
 )
 select jsonb_build_object('total',(select count(*) from matches),
   'rows',coalesce((select jsonb_agg(portion order by created_at desc,id desc) from portion),'[]'::jsonb));
$$;
revoke execute on function public.search_leads(text,text,integer) from public,anon,authenticated;
grant execute on function public.search_leads(text,text,integer) to service_role;
commit;

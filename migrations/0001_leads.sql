create table leads (
 id text primary key not null,
 created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 name text not null check (length(trim(name)) between 1 and 100),
 phone text not null check (phone glob '+[1-9]*' and substr(phone,2) not glob '*[^0-9]*' and length(phone) between 7 and 16
  and (phone not glob '+91*' or (length(phone)=13 and substr(phone,4,1) between '6' and '9'))),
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
create index leads_recent on leads(created_at desc,id desc);
create index leads_status_recent on leads(status,created_at desc,id desc);

-- Buckets are HMACs, never raw IP addresses or phone numbers. Times are Unix seconds.
create table enquiry_limits (
 bucket text primary key not null,
 expires_at integer not null,
 hits integer not null
);
create index limits_expiry on enquiry_limits(expires_at);

-- Only a keyed hash of each session token is stored.
create table admin_sessions (
 token_hash text primary key not null,
 expires_at integer not null
);

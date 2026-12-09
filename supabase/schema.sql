-- Run this in your Supabase SQL Editor

create table if not exists users (
  id text primary key,
  full_name text not null,
  email text unique not null,
  mobile text unique not null,
  emirate text default '',
  preferred_language text default 'EN',
  password_hash text not null,
  email_verified integer default 0,
  mobile_verified integer default 0,
  terms_accepted_at text not null,
  privacy_notice_version text not null,
  created_at text not null,
  updated_at text not null
);

create table if not exists sessions (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  expires_at text not null,
  created_at text not null
);

create table if not exists otp_challenges (
  id text primary key,
  purpose text not null,
  payload_json text not null,
  code_hash text not null,
  attempts integer default 0,
  expires_at text not null,
  created_at text not null
);

create table if not exists policies (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  data_json text not null,
  updated_at text not null
);

create table if not exists claims (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  data_json text not null,
  updated_at text not null
);

create table if not exists documents (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  data_json text not null,
  updated_at text not null
);

create table if not exists payments (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  data_json text not null,
  updated_at text not null
);

create table if not exists notifications (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  data_json text not null,
  updated_at text not null
);

create table if not exists audit_events (
  id text primary key,
  user_id text,
  event_type text not null,
  detail text default '',
  created_at text not null
);

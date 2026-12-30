-- CodeAlpha Task 2: Social Media Platform
-- Author: YourboyGeoff

create table users (
  id            bigint generated always as identity primary key,
  username      varchar(30)  not null unique
                check (username ~ '^[a-z0-9_]{3,30}$'),
  email         varchar(255) not null unique,
  password_hash text         not null,
  full_name     varchar(100) not null,
  bio           varchar(300) not null default '',
  avatar_url    text,
  created_at    timestamptz  not null default now()
);

create table posts (
  id         bigint generated always as identity primary key,
  user_id    bigint not null references users(id) on delete cascade,
  content    varchar(1000) not null check (length(trim(content)) > 0),
  image_url  text,
  created_at timestamptz not null default now()
);

create table comments (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references posts(id) on delete cascade,
  user_id    bigint not null references users(id) on delete cascade,
  content    varchar(500) not null check (length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

create table likes (
  user_id    bigint not null references users(id) on delete cascade,
  post_id    bigint not null references posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table follows (
  follower_id  bigint not null references users(id) on delete cascade,
  following_id bigint not null references users(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- Indexes make common lookups faster
create index on posts (user_id);
create index on posts (created_at desc);
create index on comments (post_id);
create index on likes (post_id);
create index on follows (following_id);

-- Block Supabase's public API; only our Express server should access data
alter table users    enable row level security;
alter table posts    enable row level security;
alter table comments enable row level security;
alter table likes    enable row level security;
alter table follows  enable row level security;
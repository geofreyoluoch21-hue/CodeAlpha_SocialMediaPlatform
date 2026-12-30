# CodeAlpha Social Media Platform

A mini social media app built for Task 2 of the CodeAlpha Full Stack Development internship.

**Author:** YourboyGeoff

## Features

- Register and log in (hashed passwords, JWT)
- User profiles with bio and profile picture
- Posts with optional pictures; delete your own posts
- Comments and likes
- Follow and unfollow users

## Built with

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express
- Database: PostgreSQL (Supabase)

## Run it locally

1. Clone the repository and install the packages:

       git clone https://github.com/geofreyoluoch21-hue/CodeAlpha_SocialMediaPlatform.git
       cd CodeAlpha_SocialMediaPlatform
       npm install

2. In a new Supabase project, run `database/schema.sql` in the SQL Editor.

3. Create a `.env` file in the project folder:

       PORT=3000
       DATABASE_URL=your_supabase_session_pooler_uri
       JWT_SECRET=a_long_random_string

4. Start the server, then open http://localhost:3000

       npm start

## Main API routes

| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Create account, log in |
| GET | /api/auth/me | Current user |
| GET | /api/users/:username | View a profile |
| PUT | /api/users/me | Edit your profile |
| POST | /api/users/me/avatar | Upload a picture |
| GET, POST | /api/posts | Read the feed, create a post |
| DELETE | /api/posts/:id | Delete your post |
| GET, POST | /api/posts/:id/comments | Read and add comments |
| POST, DELETE | /api/posts/:id/like | Like, unlike |
| POST, DELETE | /api/users/:username/follow | Follow, unfollow |

## Note

Uploaded pictures are stored in the local `uploads/` folder, which is not committed to GitHub.

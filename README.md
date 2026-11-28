# LiftLog - Workout Logs

Live site: https://liftlog-qkcs.onrender.com

INFR 3120 Assignment 3
Farhan Khan (100903829)

Live site: RENDER\_LINK\_HERE

## What it is

LiftLog is a workout tracker where you can log your gym sessions, runs, etc.
Each workout has a name, date, type, how long it was, intensity, calories,
a list of exercises and some notes. You can add, view, edit and delete
workouts and everything is saved in MongoDB.

## What I used

* Node.js and Express
* MongoDB Atlas with Mongoose
* EJS for the pages (header and footer are shared partials)
* Bootstrap 5 with my own CSS on top

## Pages

* Home (splash page) - intro and the 3 most recent workouts
* Workout Logs - every workout in the database, can filter by type, search and sort
* Log a Workout - form to add a new one
* Workout details - shows one workout with Edit and Delete buttons
* Delete page - asks you to confirm before deleting (plus a popup)

## How to run it

1. npm install
2. Make a .env file (copy .env.example) and put your MongoDB connection string in it
3. npm start
4. Go to http://localhost:3000

## Keeping the password safe

The MongoDB username and password are in the .env file, which is in
.gitignore so it never gets pushed to GitHub. On Render I added it as an
environment variable instead.

## Sources

* Bootstrap 5.3.3 - https://getbootstrap.com
* Bootstrap Icons - https://icons.getbootstrap.com
* Google Fonts (Barlow, Barlow Condensed) - https://fonts.google.com
* The CSS in public/css/style.css is my own

## AI use

I used Claude (AI) as a guide while building this. It helped me understand
how the routes, controller, model and views connect and whenever I was stuck I asked for guidence, tested everything myself and
made changes where needed.


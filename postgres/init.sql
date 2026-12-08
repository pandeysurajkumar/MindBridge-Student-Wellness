-- Creates 4 isolated databases (database-per-service) and seeds demo data for QuietRiver42.
CREATE DATABASE mindbridge_auth;
CREATE DATABASE mindbridge_wellness;
CREATE DATABASE mindbridge_productivity;
CREATE DATABASE mindbridge_notify;

\connect mindbridge_auth
CREATE TABLE users(id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, pseudonym TEXT NOT NULL, wellness_uuid UUID UNIQUE NOT NULL, created_at TIMESTAMPTZ DEFAULT now());
INSERT INTO users(id,email,password_hash,pseudonym,wellness_uuid) VALUES('11111111-1111-4111-8111-111111111111','demo@mindbridge.edu','$2b$10$QnbYx2YTbtI.9HDZAhE9BuEW8aCDux8WrA4Ih4EOJxEzRip7Kbsya','QuietRiver42','a1b2c3d4-0000-4000-8000-000000000042');

\connect mindbridge_wellness
CREATE TABLE questionnaires(id SERIAL PRIMARY KEY, wellness_uuid UUID NOT NULL, type TEXT NOT NULL, responses JSONB NOT NULL, total_score INT NOT NULL, severity_band TEXT NOT NULL, risk_flag BOOLEAN DEFAULT false, submitted_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE journals(id SERIAL PRIMARY KEY, wellness_uuid UUID NOT NULL, entry_type TEXT NOT NULL CHECK (entry_type IN ('DAILY_THOUGHT','LONG_FORM')), mood_score INT CHECK (mood_score BETWEEN 1 AND 5), tags TEXT[] DEFAULT '{}', encrypted_content TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT now());
CREATE INDEX ON journals(wellness_uuid, created_at); CREATE INDEX ON questionnaires(wellness_uuid, submitted_at);
INSERT INTO questionnaires(wellness_uuid,type,responses,total_score,severity_band,risk_flag,submitted_at) VALUES('a1b2c3d4-0000-4000-8000-000000000042','COMBINED','[1,1,1,1,1,1,1,1,1,0]',9,'MILD',false,now()-interval '10 days');
-- Demo journal entries are encrypted and inserted by wellness-service on first boot.

\connect mindbridge_productivity
CREATE TABLE tasks(id SERIAL PRIMARY KEY, wellness_uuid UUID NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL, due_date DATE DEFAULT CURRENT_DATE, is_completed BOOLEAN DEFAULT false, completed_at TIMESTAMPTZ);
CREATE TABLE streaks(wellness_uuid UUID PRIMARY KEY, current_streak INT DEFAULT 0, longest_streak INT DEFAULT 0, last_completed_date DATE, activity_log JSONB DEFAULT '{}');
CREATE TABLE timetable_slots(id SERIAL PRIMARY KEY, wellness_uuid UUID NOT NULL, day_of_week INT CHECK (day_of_week BETWEEN 0 AND 6), start_time TIME NOT NULL, end_time TIME NOT NULL, title TEXT NOT NULL, category_color TEXT NOT NULL);
CREATE INDEX ON tasks(wellness_uuid); CREATE INDEX ON timetable_slots(wellness_uuid);
INSERT INTO tasks(wellness_uuid,title,category,is_completed,completed_at) VALUES
('a1b2c3d4-0000-4000-8000-000000000042','Review lecture notes','Study',true,now()-interval '1 day'),
('a1b2c3d4-0000-4000-8000-000000000042','Drink 8 glasses of water','Health',true,now()-interval '1 day'),
('a1b2c3d4-0000-4000-8000-000000000042','10-minute meditation','Wellness',false,NULL),
('a1b2c3d4-0000-4000-8000-000000000042','Call family','Personal',false,NULL);
-- 6 consecutive active days ending yesterday: completing one task today makes a 7-day streak.
INSERT INTO streaks SELECT 'a1b2c3d4-0000-4000-8000-000000000042',6,6,CURRENT_DATE-1,
 (SELECT jsonb_object_agg((CURRENT_DATE-n)::text, CASE WHEN n<=6 THEN 2+(n%2) WHEN n>=9 AND (n*7)%5>1 THEN 1+n%3 ELSE 0 END) FROM generate_series(1,29) n);
INSERT INTO timetable_slots(wellness_uuid,day_of_week,start_time,end_time,title,category_color)
SELECT 'a1b2c3d4-0000-4000-8000-000000000042',d,s.st::time,s.en::time,s.t,s.c FROM generate_series(0,5) d,
 (VALUES('09:00','11:00','Lecture Block','#B9D0E8'),('12:00','13:00','Lunch Break','#F3D9B5'),('14:00','16:00','Deep Study','#6B9AC4'),('18:00','19:00','Walk / Stretch','#CFC9E6')) s(st,en,t,c);

\connect mindbridge_notify
CREATE TABLE notifications(id SERIAL PRIMARY KEY, wellness_uuid UUID NOT NULL, cadence TEXT NOT NULL CHECK (cadence IN ('TOMORROW','WEEKLY','MONTHLY')), title TEXT NOT NULL, message_body TEXT NOT NULL, is_read BOOLEAN DEFAULT false, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE resources(id SERIAL PRIMARY KEY, type TEXT NOT NULL CHECK (type IN ('BOOK','MEDITATION')), title TEXT NOT NULL, author_or_duration TEXT NOT NULL, mood_tags TEXT[] NOT NULL, summary_or_steps TEXT NOT NULL);
CREATE INDEX ON notifications(wellness_uuid, created_at);
INSERT INTO notifications(wellness_uuid,cadence,title,message_body) VALUES
('a1b2c3d4-0000-4000-8000-000000000042','TOMORROW','Tomorrow at a glance','Lecture Block 9:00 AM, Deep Study 2:00 PM. Top priority: 10-minute meditation.'),
('a1b2c3d4-0000-4000-8000-000000000042','WEEKLY','Your week in review','You were active 6 of 7 days. Mood has been steady around 3 out of 5.'),
('a1b2c3d4-0000-4000-8000-000000000042','MONTHLY','Monthly consistency','Active on 16 of the last 30 days. Badge unlocked: 5-Day Streak.');
INSERT INTO resources(type,title,author_or_duration,mood_tags,summary_or_steps) VALUES
('BOOK','Atomic Habits','James Clear','{habit,focus,minimal}','Tiny habits compound. "You do not rise to the level of your goals; you fall to the level of your systems."'),
('BOOK','The Gifts of Imperfection','Brené Brown','{calm,anxiety,moderate,high}','Self-compassion over perfection. Wholehearted living starts with letting go of who you think you should be.'),
('BOOK','Why We Sleep','Matthew Walker','{sleep,calm,mild}','Sleep protects memory, mood and learning. Keep a steady wake time.'),
('BOOK','Deep Work','Cal Newport','{focus,minimal,mild}','Protect long, distraction-free blocks for your hardest study.'),
('BOOK','Feeling Good','David D. Burns','{low,moderate,high,anxiety}','A practical guide to noticing and reframing unhelpful thought patterns.'),
('BOOK','The Anxiety Toolkit','Alice Boyes','{anxiety,calm,mild,moderate}','Short, practical strategies for overthinking and worry.'),
('MEDITATION','4-4-4-4 Box Breathing','2 min','{calm,anxiety,high,moderate,low}','Inhale 4, hold 4, exhale 4, hold 4. Repeat for two minutes.'),
('MEDITATION','5-Minute Exam Calm','5 min','{anxiety,calm,moderate,high,focus}','Ground your feet, slow your breath, name three things you can hear, then set one small study intention.'),
('MEDITATION','Pre-Sleep Body Scan','10 min','{sleep,calm,low,mild}','Move attention from toes to head, softening each area as you exhale.'),
('MEDITATION','Focus Reset','3 min','{focus,minimal,mild}','Five slow breaths, then choose one task and begin.');

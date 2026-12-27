WITH corrections(student_name, university_name, achievement_note) AS (
  VALUES
    ('Rajat Shetti', 'Schmalkalden University of Applied Sciences', NULL::TEXT),
    ('Samrjeet SR', 'RPTU University Kaiserslautern-Landau', NULL),
    ('Abhishek Singh', 'TH Augsburg', NULL)
),
unique_profiles AS (
  SELECT
    corrections.student_name,
    corrections.university_name,
    corrections.achievement_note,
    MIN(profiles.user_id::TEXT)::UUID AS user_id
  FROM corrections
  JOIN public.profiles AS profiles
    ON LOWER(BTRIM(profiles.full_name)) = LOWER(BTRIM(corrections.student_name))
  GROUP BY corrections.student_name, corrections.university_name, corrections.achievement_note
  HAVING COUNT(DISTINCT profiles.user_id) = 1
)
UPDATE public.reviews AS reviews
SET
  university_name = unique_profiles.university_name,
  achievement_note = unique_profiles.achievement_note
FROM unique_profiles
WHERE reviews.user_id = unique_profiles.user_id
  AND (
    reviews.university_name IS DISTINCT FROM unique_profiles.university_name
    OR reviews.achievement_note IS DISTINCT FROM unique_profiles.achievement_note
  );

DO $$
DECLARE
  unmatched_names TEXT;
BEGIN
  WITH student_names(student_name) AS (
    VALUES
      ('Rajat Shetti'),
      ('Samrjeet SR'),
      ('Abhishek Singh')
  )
  SELECT STRING_AGG(unmatched.student_name, ', ' ORDER BY unmatched.student_name)
  INTO unmatched_names
  FROM (
    SELECT student_names.student_name
    FROM student_names
    LEFT JOIN public.profiles AS profiles
      ON LOWER(BTRIM(profiles.full_name)) = LOWER(BTRIM(student_names.student_name))
    GROUP BY student_names.student_name
    HAVING COUNT(DISTINCT profiles.user_id) <> 1
  ) AS unmatched;

  IF unmatched_names IS NOT NULL THEN
    RAISE NOTICE 'Review details were skipped because these profile names did not match exactly one profile: %', unmatched_names;
  END IF;
END;
$$;

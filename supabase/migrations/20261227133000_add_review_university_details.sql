ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS university_name TEXT,
  ADD COLUMN IF NOT EXISTS achievement_note TEXT;

WITH student_details(student_name, university_name, achievement_note) AS (
  VALUES
    ('Nirmal Pandey', 'TU Ilmenau', NULL::TEXT),
    ('Abhishek Singh', 'TH Augsburg', NULL),
    ('Utkarsha Tondare', 'RPTU University Kaiserslautern-Landau', NULL),
    ('Abhishek Negi', 'University of Marburg', NULL),
    ('Rajat Shetti', NULL, 'University not specified in the available information.'),
    ('Yashpriyadeep Katta', 'RPTU; Leibniz University Hannover (LUH); University of Siegen; OVGU', 'Received admits from four public universities.'),
    ('Samrjeet SR', NULL, 'University not specified in the available information.'),
    ('Pragati Jain', NULL, 'Internship at BMW Munich; this is not a university admission.'),
    ('Minmini Vasudevan', 'Saarland University', NULL),
    ('Shubham Kumar', 'TH Würzburg-Schweinfurt', NULL),
    ('Vaibhav', 'TH Rosenheim', NULL),
    ('Parth Takkar', 'TU Darmstadt', NULL),
    ('Devarsh Somani', 'University of Siegen', NULL),
    ('Raunak', 'HS Aalen', 'Received five admissions; HS Aalen is one confirmed university.'),
    ('Vandana', 'DIT', 'Received three admissions; DIT is one confirmed university.'),
    ('Deepti', 'Hof University of Applied Sciences', NULL),
    ('Harsh', 'RPTU University Kaiserslautern-Landau', NULL),
    ('Sama Harshavardhan', 'University of Bremen', NULL)
),
unique_profiles AS (
  SELECT
    details.student_name,
    details.university_name,
    details.achievement_note,
    MIN(profiles.user_id::TEXT)::UUID AS user_id
  FROM student_details AS details
  JOIN public.profiles AS profiles
    ON LOWER(BTRIM(profiles.full_name)) = LOWER(BTRIM(details.student_name))
  GROUP BY details.student_name, details.university_name, details.achievement_note
  HAVING COUNT(DISTINCT profiles.user_id) = 1
)
UPDATE public.reviews AS reviews
SET
  university_name = COALESCE(reviews.university_name, unique_profiles.university_name),
  achievement_note = COALESCE(reviews.achievement_note, unique_profiles.achievement_note)
FROM unique_profiles
WHERE reviews.user_id = unique_profiles.user_id
  AND (
    (unique_profiles.university_name IS NOT NULL AND reviews.university_name IS NULL)
    OR (unique_profiles.achievement_note IS NOT NULL AND reviews.achievement_note IS NULL)
  );

DO $$
DECLARE
  unmatched_names TEXT;
BEGIN
  WITH student_names(student_name) AS (
    VALUES
      ('Nirmal Pandey'),
      ('Abhishek Singh'),
      ('Utkarsha Tondare'),
      ('Abhishek Negi'),
      ('Rajat Shetti'),
      ('Yashpriyadeep Katta'),
      ('Samrjeet SR'),
      ('Pragati Jain'),
      ('Minmini Vasudevan'),
      ('Shubham Kumar'),
      ('Vaibhav'),
      ('Parth Takkar'),
      ('Devarsh Somani'),
      ('Raunak'),
      ('Vandana'),
      ('Deepti'),
      ('Harsh'),
      ('Sama Harshavardhan')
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
    RAISE NOTICE 'Review university details were skipped because these profile names did not match exactly one profile: %', unmatched_names;
  END IF;
END;
$$;

UPDATE public.reviews
SET university_name = 'TH Augsburg'
WHERE id = '45b89694-304a-4711-9051-2b5bd951983c'
  AND user_id = '20bef4ef-ae74-4fc9-9385-421c685f7008'
  AND university_name IS DISTINCT FROM 'TH Augsburg';

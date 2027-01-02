import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { getUniqueReviewUniversityNames } from '@/lib/reviewUniversities';

export default function StudentUniversityWall() {
  const [universityNames, setUniversityNames] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    const loadUniversities = async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('university_name')
        .eq('is_approved', true)
        .not('university_name', 'is', null)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Could not load universities from student reviews:', error);
        return;
      }

      if (active) {
        setUniversityNames(getUniqueReviewUniversityNames(data.map(({ university_name }) => university_name)));
      }
    };

    void loadUniversities();
    return () => {
      active = false;
    };
  }, []);

  if (universityNames.length === 0) return null;

  return (
    <section aria-labelledby="student-university-wall-title" className="bg-pg-bg2 py-12 sm:py-16">
      <div className="mx-auto max-w-[1080px] px-6 text-center">
        <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-pg-accent">
          Student outcomes
        </p>
        <h2 id="student-university-wall-title" className="mt-1 text-[clamp(24px,4vw,32px)]">
          Universities in our student community
        </h2>
        <p className="mx-auto mt-2 max-w-[600px] text-sm leading-relaxed text-pg-label2">
          Universities named in approved student reviews.
        </p>
        <ul className="mt-6 flex flex-wrap justify-center gap-2.5">
          {universityNames.map((name) => (
            <li
              key={name}
              className="rounded-full border border-pg-sep bg-pg-bg px-4 py-2 text-sm font-medium text-pg-label shadow-sm"
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

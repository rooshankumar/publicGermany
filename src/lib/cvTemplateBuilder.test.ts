import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildCVHtml } from './cvTemplateBuilder';
import { buildCVHtml as buildPdfCVHtml } from '../../supabase/functions/generate-academic-cv-pdf/cvTemplateBuilder';

describe('CV date formatting', () => {
  it('keeps year-only dates as years in the preview and generated PDF', () => {
    const data = [
      { full_name: 'Test Student' },
      [{ degree_title: 'Bachelor', institution: 'Test University', start_date: '2020', end_date: '2023' }],
      [{ job_title: 'Analyst', organisation: 'Test Company', start_date: 'Jun 2024', end_date: '2025' }],
    ] as const;

    for (const builder of [buildCVHtml, buildPdfCVHtml]) {
      const html = builder(...data);
      assert.ok(html.includes('2020 – 2023'));
      assert.ok(html.includes('Jun 2024 – 2025'));
      assert.ok(!html.includes('Jan 2020'));
      assert.ok(!html.includes('Jan 2023'));
    }
  });
});

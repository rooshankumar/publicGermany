import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { toast as sonnerToast } from '@/components/ui/sonner';
import { uploadWithProgress } from '@/lib/uploadWithProgress';
import { sendEmail } from '@/lib/sendEmail';

export type DocumentCategoryId = 'personal' | 'academic' | 'visa' | 'additional';

export interface AdditionalDocument {
  id: string;
  file_name: string;
  upload_path: string | null;
  file_url: string | null;
  status: string | null;
  admin_notes: string | null;
}

export const DOCUMENT_CATEGORIES: { id: DocumentCategoryId; label: string; keys: string[] }[] = [
  { id: 'personal', label: 'Personal', keys: ['passport_copy', 'passport_photo', 'signature'] },
  {
    id: 'academic',
    label: 'Academic',
    keys: [
      'class_x', 'class_xii',
      'bachelor_degree_certificate', 'bachelor_degree_transcript', 'bachelor_all_sem_marksheets',
      'bachelor_module_handbook', 'bachelor_thesis', 'project_major', 'project_minor',
      'master_degree_certificate', 'master_degree_transcript', 'master_all_sem_marksheets',
      'english_language_certificate', 'german_language_certificate',
      'recommendation_letter_1', 'recommendation_letter_2',
      'work_experience_1', 'work_experience_2',
      'official_grading_certificate', 'ects_conversion_certificate',
      'motivation_letter', 'cv',
    ],
  },
  { id: 'visa', label: 'Visa', keys: ['aps_certificate', 'admission_letter', 'financial_proof', 'health_insurance'] },
  { id: 'additional', label: 'Additional', keys: [] },
];

export const DOCUMENTS = [
  // Personal Documents
  { key: 'passport_copy', label: 'Passport Copy', maxFiles: 1 },
  { key: 'passport_photo', label: 'Passport Size Photograph (White Background)', maxFiles: 1 },
  { key: 'signature', label: 'Signature', maxFiles: 1, accept: 'image/*,application/pdf' },
  
  // School Documents
  { key: 'class_x', label: 'Class X Marksheet and Certificate', maxFiles: 2 },
  { key: 'class_xii', label: 'Class XII Marksheet and Certificate', maxFiles: 2 },
  
  // Bachelor's Degree Documents
  { key: 'bachelor_degree_certificate', label: 'Bachelor Degree Certificate', maxFiles: 1 },
  { key: 'bachelor_degree_transcript', label: 'Bachelor Degree Transcript', maxFiles: 1 },
  { key: 'bachelor_all_sem_marksheets', label: 'Bachelor All Semesters Marksheets', maxFiles: 10 },
  { key: 'bachelor_module_handbook', label: 'Bachelor Module Handbook / Coursework PDF', maxFiles: 3 },
  { key: 'bachelor_thesis', label: 'Bachelor Final Year Project / Thesis PDF', maxFiles: 2 },
  { key: 'project_major', label: 'Project Major', maxFiles: 2 },
  { key: 'project_minor', label: 'Project Minor', maxFiles: 2 },
  
  // Master's Degree Documents
  { key: 'master_degree_certificate', label: 'Master Degree Certificate (if applicable)', maxFiles: 1 },
  { key: 'master_degree_transcript', label: 'Master Degree Transcript (if applicable)', maxFiles: 1 },
  { key: 'master_all_sem_marksheets', label: 'Master All Semesters Marksheets (if applicable)', maxFiles: 10 },
  
  // Language Certificates
  { key: 'english_language_certificate', label: 'English Language Certificate (IELTS/TOEFL)', maxFiles: 2 },
  { key: 'german_language_certificate', label: 'German Language Certificate (Goethe/TestDaF)', maxFiles: 2 },
  
  // Recommendation Letters
  { key: 'recommendation_letter_1', label: 'Recommendation Letter 1', maxFiles: 1 },
  { key: 'recommendation_letter_2', label: 'Recommendation Letter 2', maxFiles: 1 },
  
  // Work Experience Documents
  { key: 'work_experience_1', label: 'Work Experience - Offer & Experience Certificate 1', maxFiles: 2 },
  { key: 'work_experience_2', label: 'Work Experience - Offer & Experience Certificate 2', maxFiles: 2 },
  
  // Official Academic Documents
  { key: 'official_grading_certificate', label: 'Official Grading Certificate', maxFiles: 1 },
  { key: 'ects_conversion_certificate', label: 'Official Credit Points to ECTS Conversion Certificate', maxFiles: 1 },
  
  // Application Documents
  { key: 'motivation_letter', label: 'Motivation Letter / SOP (LOM)', maxFiles: 2 },
  { key: 'cv', label: 'CV / Resume', maxFiles: 1 },
  
  // APS & Admission
  { key: 'aps_certificate', label: 'APS Certificate', maxFiles: 2 },
  { key: 'admission_letter', label: 'Admission Letter', maxFiles: 1 },
  
  // Financial & Insurance
  { key: 'financial_proof', label: 'Financial Proof / Blocked Account', maxFiles: 3 },
  { key: 'health_insurance', label: 'Proof of Health Insurance', maxFiles: 2 },
];

export type RequiredDocumentDef = {
  key: string;
  label: string;
  maxFiles: number;
  accept?: string;
};

// Map document keys to standardized base filenames used when storing files.
const CATEGORY_BASE_FILENAME: Record<string, string> = {
  passport_copy: 'Passport',
  passport_photo: 'Passport_Photo',
  signature: 'Signature',
  class_x: 'Class_X_Marksheet_Certificate',
  class_xii: 'Class_XII_Marksheet_Certificate',
  bachelor_degree_certificate: 'Bachelor_Degree_Certificate',
  bachelor_degree_transcript: 'Bachelor_Degree_Transcript',
  bachelor_all_sem_marksheets: 'Bachelor_All_Semester_Marksheets',
  bachelor_module_handbook: 'Bachelor_Module_Handbook',
  bachelor_thesis: 'Bachelor_Final_Year_Project_Thesis',
  project_major: 'Project_Major',
  project_minor: 'Project_Minor',
  master_degree_certificate: 'Master_Degree_Certificate',
  master_degree_transcript: 'Master_Degree_Transcript',
  master_all_sem_marksheets: 'Master_All_Semester_Marksheets',
  english_language_certificate: 'English_Language_Certificate',
  german_language_certificate: 'German_Language_Certificate',
  recommendation_letter_1: 'Recommendation_Letter_1',
  recommendation_letter_2: 'Recommendation_Letter_2',
  work_experience_1: 'Work_Experience_Certificate_1',
  work_experience_2: 'Work_Experience_Certificate_2',
  official_grading_certificate: 'Official_Grading_Certificate',
  ects_conversion_certificate: 'ECTS_Conversion_Certificate',
  motivation_letter: 'Motivation_Letter',
  cv: 'CV_Resume',
  aps_certificate: 'APS_Certificate',
  admission_letter: 'Admission_Letter',
  financial_proof: 'Financial_Proof',
  health_insurance: 'Health_Insurance',
  // Legacy mappings for backward compatibility
  academic_transcripts: 'Academic_Transcripts',
  degree_certificate: 'Degree_Certificate',
  language_certificates: 'Language_Certificates',
  recommendation_letter: 'Recommendation_Letter',
  all_sem_marksheets: 'All_Semester_Marksheets',
  bachelor_degree: 'Bachelor_Degree_Transcript',
  master_degree: 'Master_Degree_Transcripts',
};

interface DocumentMeta {
  id: string;
  category: string;
  file_url: string;
  file_name: string;
  upload_path?: string;
  status?: 'pending' | 'approved' | 'rejected';
  admin_notes?: string | null;
}

interface APSProps {
  activeCategory: DocumentCategoryId;
  requiredDocuments?: RequiredDocumentDef[];
  additionalDocs?: AdditionalDocument[];
  onUploadAdditional?: () => void;
  onReplaceAdditional?: (doc: AdditionalDocument) => void;
}

function APSRequiredDocuments({ activeCategory, requiredDocuments, additionalDocs = [], onUploadAdditional, onReplaceAdditional }: APSProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [docs, setDocs] = useState<Record<string, DocumentMeta | null>>({});
  const [loadingDoc, setLoadingDoc] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fetching, setFetching] = useState(true);
  const initialLoadDone = useRef(false);
  const requiredList = requiredDocuments && requiredDocuments.length > 0 ? requiredDocuments : (DOCUMENTS as RequiredDocumentDef[]);
  const activeCategoryConfig = DOCUMENT_CATEGORIES.find(category => category.id === activeCategory);
  const categoryDocs = activeCategoryConfig
    ? activeCategoryConfig.keys.map(key => requiredList.find(document => document.key === key)).filter(Boolean) as RequiredDocumentDef[]
    : [];

  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB (matches Supabase Storage default limit)

  const fetchDocs = useCallback(async () => {
    if (!profile?.user_id) return;
    // Only show loading skeleton on first load, not on re-fetches
    if (!initialLoadDone.current) setFetching(true);
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('id, category, file_url, file_name, upload_path, status, admin_notes')
        .eq('user_id', profile.user_id);
      if (error) throw error;
      const docMap: Record<string, DocumentMeta | null> = {};
      requiredList.forEach(doc => { docMap[doc.key] = null; });
      if (data && data.length > 0) {
        data.forEach((doc) => {
          if (doc.category in docMap) {
            const status: DocumentMeta['status'] =
              doc.status === 'approved' || doc.status === 'rejected' || doc.status === 'pending'
                ? doc.status
                : 'pending';
            docMap[doc.category] = { ...doc, status };
          }
        });
      }
      setDocs(docMap);
    } catch (error) {
      console.error('Error fetching documents:', error);
    } finally {
      setFetching(false);
      initialLoadDone.current = true;
    }
  }, [profile?.user_id, requiredList]);

  useEffect(() => {
    fetchDocs();
    if (!profile?.user_id) return;
    const channel = supabase
      .channel(`docs-${profile.user_id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'documents', filter: `user_id=eq.${profile.user_id}` }, () => fetchDocs())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [profile?.user_id, fetchDocs]);

  const handleUpload = async (key: string, file: File) => {
    if (!profile?.user_id) {
      toast({ title: 'Authentication required', description: 'Please log in to upload documents.', variant: 'destructive' });
      return;
    }
    
    // Client-side file size validation
    if (file.size > MAX_FILE_SIZE) {
      toast({
        title: 'File too large',
        description: `File size must be under 5 MB. This file is ${(file.size / (1024 * 1024)).toFixed(1)} MB.`,
        variant: 'destructive',
      });
      return;
    }

    setLoadingDoc(key);
    setUploadProgress(0);
    try {
      const originalExt = (() => { const dot = file.name.lastIndexOf('.'); return dot >= 0 ? file.name.slice(dot) : ''; })();
      const base = CATEGORY_BASE_FILENAME[key] || key;
      const firstName = profile?.full_name?.split(' ')[0] || 'user';
      const safeBaseName = base.replace(/[^a-zA-Z0-9-_ ()]/g, '_');
      const storedFileName = `${firstName}_${safeBaseName}${originalExt || ''}`;
      const fileName = `${Date.now()}-${storedFileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filePath = `${profile.user_id}/${key}/${fileName}`;

      // Upload new file FIRST (safe order: don't delete old until new succeeds)
      try {
        await uploadWithProgress({
          bucket: 'documents',
          path: filePath,
          file,
          onProgress: setUploadProgress,
        });
      } catch (uploadError) {
        console.error('Upload error:', uploadError);
        if (uploadError instanceof Error && uploadError.message.includes('already exists')) {
          throw new Error('A file with this name already exists. Please try again.');
        }
        throw new Error(uploadError instanceof Error
          ? uploadError.message
          : 'Failed to upload file. Please try again or contact support.');
      }

      const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(filePath);
      if (!publicUrl) throw new Error('Failed to generate public URL');

      // Then upsert the database record
      const { error: dbError } = await supabase
        .from('documents')
        .upsert({
          user_id: profile.user_id,
          category: key,
          file_url: publicUrl,
          file_name: storedFileName,
          file_size: file.size,
          file_type: file.type,
          upload_path: filePath,
          module: 'aps_documents',
          updated_at: new Date().toISOString(),
          status: 'pending',
        })
        .select()
        .single();
      if (dbError) { console.error('Database error:', dbError); throw new Error('Failed to save document metadata'); }

      // Only NOW delete the old file (after new upload succeeded)
      const existingDoc = docs[key];
      if (existingDoc?.upload_path) {
        try { await supabase.storage.from('documents').remove([existingDoc.upload_path]); } catch (e) { console.warn('Failed to delete old file:', e); }
      }

      await fetchDocs();
      sonnerToast.success('Successfully uploaded', {
        description: 'Your document has been submitted for review.',
        duration: 3000,
        className: 'max-w-[320px] !border-green-700 !bg-green-600 !p-3 !text-xs !font-bold !text-white shadow-lg',
        descriptionClassName: '!text-[11px] !font-semibold !text-white/90',
      });

      try {
        const { data: { user } } = await supabase.auth.getUser();
        const to = user?.email;
        if (to) {
          const label = (requiredList.find(d => d.key === key)?.label || key);
          const { wrapInEmailTemplate, getPersonalizedGreeting, signOffs } = await import('@/lib/emailTemplate');
          const emailContent = `Your document <strong>${label}</strong> was uploaded successfully and is now <strong>pending</strong> review.<br/><br/>We will notify you once it is approved or if any changes are required.`;
          const emailHtml = wrapInEmailTemplate(emailContent, { customGreeting: getPersonalizedGreeting(profile?.full_name || ''), signOff: signOffs.team });
          await sendEmail(to, 'We received your document', emailHtml);
        }
      } catch (_) { /* ignore email errors */ }
    } catch (error) {
      console.error('Error in handleUpload:', error);
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'Unknown error occurred. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoadingDoc(null);
      setUploadProgress(0);
    }
  };

  // Render a single document row
  const renderDocRow = (doc: RequiredDocumentDef) => {
    const docData = docs[doc.key];
    const status = docData?.status || 'pending';
    const dotColor = status === 'approved'
      ? 'bg-pg-success'
      : status === 'rejected'
        ? 'bg-pg-error'
        : 'bg-orange-500';

    return (
      <div key={doc.key} className="flex min-h-14 items-center justify-between gap-3 px-1">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${dotColor}`}
            role="img"
            aria-label={status}
            title={docData?.admin_notes && status === 'rejected' ? `Rejected: ${docData.admin_notes}` : status}
          />
          <span className="truncate text-sm">{doc.label}</span>
        </div>
        <DocumentActionButton
          accept={doc.accept}
          hasDocument={!!docData}
          loading={loadingDoc === doc.key}
          progress={uploadProgress}
          onUpload={(file) => handleUpload(doc.key, file)}
          onView={() => docData && openDocument(docData.upload_path, docData.file_url)}
        />
      </div>
    );
  };

  return (
    <div className="w-full">
      {activeCategory !== 'additional' && (
        fetching ? (
          <div className="divide-y divide-border/60 rounded-lg border px-4">
            {categoryDocs.map(document => (
              <div key={document.key} className="flex min-h-14 items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 rounded-full bg-muted animate-pulse" />
                  <span className="h-4 w-40 max-w-[55vw] rounded bg-muted animate-pulse" />
                </div>
                <span className="h-11 w-20 rounded-md bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-border/60 rounded-lg border px-4">
            {categoryDocs.map(renderDocRow)}
          </div>
        )
      )}

      {activeCategory === 'additional' && onUploadAdditional && (
        <section className="mt-6">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium">Additional documents</h2>
            <Button onClick={onUploadAdditional} variant="outline" className="min-h-11 px-4">
              Add document
            </Button>
          </div>
          {additionalDocs.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No additional documents</p>
          ) : (
            <div className="divide-y divide-border/60 rounded-lg border px-4">
              {additionalDocs.map((document) => {
                const status = document.status || 'pending';
                const dotColor = status === 'approved'
                  ? 'bg-pg-success'
                  : status === 'rejected'
                    ? 'bg-pg-error'
                    : 'bg-orange-500';
                return (
                  <div key={document.id} className="flex min-h-14 items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${dotColor}`}
                        role="img"
                        aria-label={status}
                        title={document.admin_notes && status === 'rejected' ? `Rejected: ${document.admin_notes}` : status}
                      />
                      <span className="truncate text-sm">{document.file_name}</span>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="min-h-11 min-w-28 px-3 text-xs">
                          View / Replace
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => openDocument(document.upload_path, document.file_url)}>
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => onReplaceAdditional?.(document)}>
                          Replace
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function DocumentActionButton({
  accept,
  hasDocument,
  loading,
  progress,
  onUpload,
  onView,
}: {
  accept?: string;
  hasDocument: boolean;
  loading: boolean;
  progress: number;
  onUpload: (file: File) => void;
  onView: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept || 'application/pdf,image/*,.doc,.docx'}
        className="hidden"
        disabled={loading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onUpload(file);
        }}
      />
      {loading ? (
        <div className="w-24 space-y-1" role="status" aria-label={`Uploading document: ${progress}%`}>
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Uploading</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
      ) : hasDocument ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="min-h-11 min-w-28 px-3 text-xs" disabled={loading}>
              View / Replace
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={onView}>View</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => inputRef.current?.click()}>Replace</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button
          variant="outline"
          className="min-h-11 min-w-20 px-3"
          onClick={() => inputRef.current?.click()}
        >
          Upload
        </Button>
      )}
    </>
  );
}

async function openDocument(pathOrUrl?: string, fallbackUrl?: string) {
  if (!pathOrUrl) return;
  const { data, error } = await supabase.storage.from('documents').createSignedUrl(pathOrUrl, 60);
  if (error) {
    console.error('Failed to create a document link:', error);
    if (fallbackUrl) window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  const url = data?.signedUrl || fallbackUrl;
  if (url) window.open(url, '_blank', 'noopener,noreferrer');
}

export default APSRequiredDocuments;

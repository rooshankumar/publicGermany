import { supabase } from '@/integrations/supabase/client';

interface UploadWithProgressOptions {
  bucket: string;
  path: string;
  file: File;
  upsert?: boolean;
  onProgress?: (progress: number) => void;
}

export async function uploadWithProgress({
  bucket,
  path,
  file,
  upsert = false,
  onProgress,
}: UploadWithProgressOptions): Promise<void> {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) throw new Error('You must be signed in to upload documents.');

  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL.replace(/\/$/, '');
  const uploadUrl = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodedPath}`;

  await new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', uploadUrl);
    request.setRequestHeader('apikey', import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
    request.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
    request.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    request.setRequestHeader('cache-control', 'max-age=3600');
    request.setRequestHeader('x-upsert', String(upsert));

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.min(99, Math.round((event.loaded / event.total) * 100)));
      }
    };

    request.onerror = () => reject(new Error('Network error while uploading the document.'));
    request.onabort = () => reject(new Error('Document upload was cancelled.'));
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        onProgress?.(100);
        resolve();
        return;
      }

      let message = request.responseText || `Document upload failed (${request.status}).`;
      try {
        const response = JSON.parse(request.responseText) as { message?: string; error?: string };
        message = response.message || response.error || message;
      } catch {
        // Keep the response text when the server does not return JSON.
      }
      reject(new Error(message));
    };

    request.send(file);
  });
}

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Layout from '@/components/Layout';
import APSRequiredDocuments, {
  DOCUMENTS,
  DOCUMENT_CATEGORIES,
  type AdditionalDocument,
  type DocumentCategoryId,
} from '@/components/APSRequiredDocuments';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast as sonnerToast } from '@/components/ui/sonner';
import { uploadWithProgress } from '@/lib/uploadWithProgress';

type UserDocument = {
  id: string;
  category: string | null;
  file_url: string | null;
  file_name: string | null;
  upload_path: string | null;
  status: string | null;
};

const debounce = (fn: () => void, delay = 300) => {
  let t: ReturnType<typeof setTimeout>;
  return () => {
    clearTimeout(t);
    t = setTimeout(fn, delay);
  };
};

const Documents = () => {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [userDocs, setUserDocs] = useState<Record<string, UserDocument | null>>({});
  const [activeCategory, setActiveCategory] = useState<DocumentCategoryId>('personal');
  
  // Additional documents state
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customFileName, setCustomFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [additionalUploadProgress, setAdditionalUploadProgress] = useState(0);
  const [additionalDocs, setAdditionalDocs] = useState<AdditionalDocument[]>([]);
  const [editingAdditionalDoc, setEditingAdditionalDoc] = useState<AdditionalDocument | null>(null);

  const fetchUserDocs = async (): Promise<UserDocument[]> => {
    if (!profile?.user_id) return [];
    const { data, error } = await supabase
      .from('documents')
      .select('id, category, file_url, file_name, upload_path, status')
      .eq('user_id', profile.user_id);
    if (error) throw error;
    return data || [];
  };

  const { data: fetchedDocuments, refetch: refetchDocuments } = useQuery({
    queryKey: ['documents', profile?.user_id],
    queryFn: fetchUserDocs,
    enabled: !!profile?.user_id,
  });

  // Map fetched docs into a keyed object for quick status lookups
  useEffect(() => {
    const data = fetchedDocuments || [];
    const map: Record<string, UserDocument | null> = {};
    DOCUMENTS.forEach(d => { map[d.key] = null; });
    data.forEach((d) => {
      if (d?.category && d.file_url) map[d.category] = d;
    });
    setUserDocs(map);
  }, [fetchedDocuments]);

  // Realtime refetch with debounce
  useEffect(() => {
    if (!profile?.user_id) return;
    const channel = supabase
      .channel(`documents-user-${profile.user_id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'documents', filter: `user_id=eq.${profile.user_id}` }, debounce(() => { void refetchDocuments(); }, 400))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [profile?.user_id, refetchDocuments]);

  // Fetch additional documents
  useEffect(() => {
    if (!profile?.user_id) return;
    const fetchAdditionalDocs = async () => {
      const result = await supabase
        .from('documents')
        .select('id, user_id, file_name, upload_path, file_url, file_size, file_type, category, module, status, admin_notes, created_at, updated_at')
        .eq('user_id', profile.user_id)
        .eq('module', 'additional_documents')
        .order('created_at', { ascending: false });
      if (!result.error && result.data) {
        setAdditionalDocs(result.data);
      }
    };
    fetchAdditionalDocs();
  }, [profile?.user_id]);

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setCustomFileName(file.name);
    }
  };

  // Reset form when dialog opens
  const handleOpenDialog = (document: AdditionalDocument | null = null) => {
    setEditingAdditionalDoc(document);
    setSelectedFile(null);
    setCustomFileName(document?.file_name || '');
    setAdditionalUploadProgress(0);
    setShowUploadDialog(true);
  };

  // Upload additional document
  const handleUploadAdditional = async () => {
    if (!selectedFile) {
      toast({ title: 'Error', description: 'Please select a file', variant: 'destructive' });
      return;
    }
    
    if (!customFileName || !customFileName.trim()) {
      toast({ title: 'Error', description: 'Please provide a document name', variant: 'destructive' });
      return;
    }
    
    if (!profile?.user_id) {
      toast({ title: 'Error', description: 'User not authenticated', variant: 'destructive' });
      return;
    }

    try {
      setUploading(true);
      setAdditionalUploadProgress(0);
      
      const fileExt = selectedFile.name.split('.').pop();
      const firstName = profile?.full_name?.split(' ')[0] || 'user';
      
      let documentName = customFileName.trim();
      if (editingAdditionalDoc) {
        const firstNamePrefix = `${firstName}_`;
        if (documentName.startsWith(firstNamePrefix)) {
          documentName = documentName.slice(firstNamePrefix.length);
        }
        documentName = documentName.replace(/\.[a-zA-Z0-9]+$/, '');
      }
      let finalFileName = documentName;
      const hasExtension = /\.[a-zA-Z0-9]+$/.test(finalFileName);
      if (!hasExtension && fileExt) {
        finalFileName = `${finalFileName}.${fileExt}`;
      }
      
      const sanitizedName = finalFileName.replace(/[^a-zA-Z0-9.]/g, '_');
      const fileName = `${firstName}_${sanitizedName}`;
      const filePath = `additional/${profile.user_id}/${Date.now()}_${fileName}`;

      await uploadWithProgress({
        bucket: 'documents',
        path: filePath,
        file: selectedFile,
        onProgress: setAdditionalUploadProgress,
      });

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      const documentRecord = {
          user_id: profile.user_id,
          file_name: fileName,
          upload_path: filePath,
          file_url: publicUrl,
          file_size: selectedFile.size,
          file_type: selectedFile.type,
          category: 'additional',
          module: 'additional_documents',
          status: 'pending'
      };
      const { error: dbError } = editingAdditionalDoc
        ? await supabase.from('documents').update(documentRecord).eq('id', editingAdditionalDoc.id)
        : await supabase.from('documents').insert(documentRecord);

      if (dbError) throw dbError;

      let oldFileCleanupFailed = false;
      if (editingAdditionalDoc?.upload_path) {
        const { error: cleanupError } = await supabase.storage
          .from('documents')
          .remove([editingAdditionalDoc.upload_path]);
        if (cleanupError) {
          console.error('Failed to remove replaced additional document:', cleanupError);
          oldFileCleanupFailed = true;
        }
      }
      
      const result = await supabase
        .from('documents')
        .select('id, user_id, file_name, upload_path, file_url, file_size, file_type, category, module, status, admin_notes, created_at, updated_at')
        .eq('user_id', profile.user_id)
        .eq('module', 'additional_documents')
        .order('created_at', { ascending: false });
      if (result.data) setAdditionalDocs(result.data);

      setAdditionalUploadProgress(100);
      sonnerToast.success('Successfully uploaded', {
        description: oldFileCleanupFailed
          ? 'The new document was saved, but the previous file could not be removed.'
          : editingAdditionalDoc ? 'Document replaced successfully' : 'Document uploaded successfully',
        duration: 3000,
        className: 'max-w-[320px] !border-green-700 !bg-green-600 !p-3 !text-xs !font-bold !text-white shadow-lg',
        descriptionClassName: '!text-[11px] !font-semibold !text-white/90',
      });
      setSelectedFile(null);
      setCustomFileName('');
      setEditingAdditionalDoc(null);
      setShowUploadDialog(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Document upload failed. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
      setAdditionalUploadProgress(0);
    }
  };

  const approvedDocuments = DOCUMENTS.filter((document) => userDocs[document.key]?.status === 'approved').length;
  const uploadProgress = Math.round((approvedDocuments / DOCUMENTS.length) * 100);

  return (
    <Layout>
      <div className="w-[calc(100%+1.5rem)] -mx-3 px-4 space-y-4 pb-8 sm:w-[calc(100%+2rem)] sm:-mx-4 lg:mx-auto lg:w-full lg:max-w-[720px]">
        <h1 className="text-lg font-bold tracking-tight">My Documents</h1>
        <Progress value={uploadProgress} className="h-1" aria-label="Document approval progress" />
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2" role="tablist" aria-label="Document categories">
          {DOCUMENT_CATEGORIES.map((category) => (
            <Button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              variant={activeCategory === category.id ? 'default' : 'outline'}
              className="min-h-11 min-w-0 whitespace-nowrap rounded-full px-1 text-[11px] sm:px-2 sm:text-sm"
            >
              {category.label}
            </Button>
          ))}
        </div>
        <APSRequiredDocuments
          activeCategory={activeCategory}
          additionalDocs={additionalDocs}
          onUploadAdditional={() => handleOpenDialog()}
          onReplaceAdditional={handleOpenDialog}
        />

        {/* Upload Dialog */}
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingAdditionalDoc ? 'Replace Additional Document' : 'Upload Additional Document'}</DialogTitle>
              <DialogDescription>
                Choose a file and give it a custom name before uploading
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="file">Select File</Label>
                <Input
                  id="file"
                  type="file"
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
                {selectedFile && (
                  <p className="text-xs text-muted-foreground mt-1">
                    {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="customName">Document Name *</Label>
                <Input
                  id="customName"
                  placeholder="e.g., Bachelor Transcript Semester 1"
                  value={customFileName}
                  onChange={(e) => setCustomFileName(e.target.value)}
                  disabled={uploading}
                />
              </div>
              
              {uploading && additionalUploadProgress > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Uploading...</span>
                    <span>{additionalUploadProgress}%</span>
                  </div>
                  <Progress value={additionalUploadProgress} className="h-1.5" />
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowUploadDialog(false)} disabled={uploading} size="sm">
                Cancel
              </Button>
              <Button onClick={handleUploadAdditional} disabled={uploading || !selectedFile || !customFileName.trim()} size="sm">
                {uploading ? 'Uploading...' : 'Upload'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </Layout>
  );
};

export default Documents;

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Star, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const INDIAN_STATES_AND_UNION_TERRITORIES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
] as const;

interface ReviewFormProps {
  onSubmitSuccess?: () => void;
  initialRating?: number;
  initialReview?: string;
  serviceType?: string;
}

export function ReviewForm({ 
  onSubmitSuccess, 
  initialRating = 0,
  initialReview = '',
  serviceType = 'general'
}: ReviewFormProps) {
  const [rating, setRating] = useState(initialRating);
  const [review, setReview] = useState(initialReview);
  const [universityName, setUniversityName] = useState('');
  const [achievementNote, setAchievementNote] = useState('');
  const [studentState, setStudentState] = useState('');
  const [showStatePublicly, setShowStatePublicly] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleRatingClick = (selectedRating: number) => {
    setRating(selectedRating);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please sign in to submit a review.',
        variant: 'destructive',
      });
      return;
    }

    if (rating === 0) {
      toast({
        title: 'Rating required',
        description: 'Please select a rating before submitting.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      
      const { error } = await supabase.from('reviews').insert([
        {
          user_id: user.id,
          rating,
          review_text: review,
          service_type: serviceType,
          university_name: universityName.trim() || null,
          achievement_note: achievementNote.trim() || null,
          state: showStatePublicly ? studentState.trim() || null : null,
          is_approved: false, // Needs admin approval
        },
      ]);

      if (error) throw error;

      toast({
        title: 'Review submitted!',
        description: 'Thank you for your feedback. Your review is pending approval.',
      });

      setRating(0);
      setReview('');
      setUniversityName('');
      setAchievementNote('');
      setStudentState('');
      setShowStatePublicly(false);
      
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast({
        title: 'Error',
        description: 'There was an error submitting your review. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="rating">Your Rating</Label>
        <div className="flex items-center mt-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className={`p-1 focus:outline-none ${
                star <= rating ? 'text-yellow-400' : 'text-muted-foreground'
              }`}
              onClick={() => handleRatingClick(star)}
              disabled={isSubmitting}
            >
              <Star 
                className={`w-6 h-6 ${star <= rating ? 'fill-current' : ''}`} 
              />
            </button>
          ))}
        </div>
      </div>
      
      <div>
        <Label htmlFor="review">Your Review</Label>
        <Textarea
          id="review"
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="Share your experience..."
          className="mt-1 min-h-[100px]"
          disabled={isSubmitting}
        />
      </div>

      <div>
        <Label htmlFor="review-university">University (if admitted or enrolled)</Label>
        <Input
          id="review-university"
          value={universityName}
          onChange={(event) => setUniversityName(event.target.value)}
          placeholder="e.g. TU Ilmenau"
          className="mt-1"
          disabled={isSubmitting}
        />
        <p className="mt-1 text-xs text-muted-foreground">Leave blank if you have not received an admission yet.</p>
      </div>

      <div>
        <Label htmlFor="review-achievement">Other outcome details (optional)</Label>
        <Input
          id="review-achievement"
          value={achievementNote}
          onChange={(event) => setAchievementNote(event.target.value)}
          placeholder="e.g. Four university admits or an internship"
          className="mt-1"
          disabled={isSubmitting}
        />
      </div>

      <div>
        <Label htmlFor="review-state">State (optional)</Label>
        <Select
          value={studentState || 'none'}
          onValueChange={(value) => {
            setStudentState(value === 'none' ? '' : value);
            if (value === 'none') setShowStatePublicly(false);
          }}
          disabled={isSubmitting}
        >
          <SelectTrigger id="review-state" className="mt-1">
            <SelectValue placeholder="Select your state or union territory" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Prefer not to share</SelectItem>
            {INDIAN_STATES_AND_UNION_TERRITORIES.map((state) => (
              <SelectItem key={state} value={state}>{state}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="mt-1 text-xs text-muted-foreground">
          Only your state name is collected, not a residence address. It will be shown with your public review only if you opt in.
        </p>
        {studentState.trim() && (
          <label className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
            <Checkbox
              checked={showStatePublicly}
              onCheckedChange={(checked) => setShowStatePublicly(checked === true)}
              disabled={isSubmitting}
              aria-label="Agree to show my state with my public review"
            />
            <span>I agree to show my state with my public review.</span>
          </label>
        )}
      </div>
      
      <div className="flex justify-end">
        <Button 
          type="submit" 
          disabled={isSubmitting || rating === 0}
          className="min-w-[120px]"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            'Submit Review'
          )}
        </Button>
      </div>
    </form>
  );
}

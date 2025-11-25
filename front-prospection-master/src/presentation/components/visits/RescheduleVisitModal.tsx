import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  rescheduleVisitSchema,
  RescheduleVisitFormData,
} from '@/domain/validation/visit.schema';
import { useRescheduleVisit } from '@/presentation/hooks/use-visits';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface RescheduleVisitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visitId: number;
  currentScheduledAt?: string;
}

export function RescheduleVisitModal({
  open,
  onOpenChange,
  visitId,
  currentScheduledAt,
}: RescheduleVisitModalProps) {
  const rescheduleVisit = useRescheduleVisit();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<RescheduleVisitFormData>({
    resolver: zodResolver(rescheduleVisitSchema),
    defaultValues: {
      scheduled_at: currentScheduledAt
        ? format(new Date(currentScheduledAt), "yyyy-MM-dd'T'HH:mm")
        : '',
      comment: '',
    },
  });

  useEffect(() => {
    if (open && currentScheduledAt) {
      reset({
        scheduled_at: format(new Date(currentScheduledAt), "yyyy-MM-dd'T'HH:mm"),
        comment: '',
      });
    }
  }, [open, currentScheduledAt, reset]);

  const onSubmit = async (data: RescheduleVisitFormData) => {
    try {
      // Convert datetime-local to ISO string
      const submitData = {
        ...data,
        scheduled_at: new Date(data.scheduled_at).toISOString(),
      };

      await rescheduleVisit.mutateAsync({ id: visitId, data: submitData });
      onOpenChange(false);
      reset();
    } catch (error) {
      // Error handling is done in the hooks
      console.error('Form submission error:', error);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Reprogrammer la visite</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            {/* New Scheduled Date and Time */}
            <div className="space-y-2">
              <Label htmlFor="scheduled_at">
                Nouvelle date et heure <span className="text-destructive">*</span>
              </Label>
              <Input
                id="scheduled_at"
                type="datetime-local"
                {...register('scheduled_at')}
                aria-invalid={!!errors.scheduled_at}
              />
              {errors.scheduled_at && (
                <p className="text-sm text-destructive">{errors.scheduled_at.message}</p>
              )}
            </div>

            {/* Comment for Rescheduling */}
            <div className="space-y-2">
              <Label htmlFor="comment">Commentaire (optionnel)</Label>
              <textarea
                id="comment"
                {...register('comment')}
                placeholder="Expliquez pourquoi la visite est reprogrammée..."
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.comment && (
                <p className="text-sm text-destructive">{errors.comment.message}</p>
              )}
            </div>
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Reprogrammer
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

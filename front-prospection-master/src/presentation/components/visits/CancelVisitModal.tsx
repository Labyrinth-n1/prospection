import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cancelVisitSchema, CancelVisitFormData } from '@/domain/validation/visit.schema';
import { useCancelVisit } from '@/presentation/hooks/use-visits';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Loader2, AlertTriangle } from 'lucide-react';

interface CancelVisitModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visitId: number;
}

export function CancelVisitModal({ open, onOpenChange, visitId }: CancelVisitModalProps) {
  const cancelVisit = useCancelVisit();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CancelVisitFormData>({
    resolver: zodResolver(cancelVisitSchema),
    defaultValues: {
      cancellation_reason: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        cancellation_reason: '',
      });
    }
  }, [open, reset]);

  const onSubmit = async (data: CancelVisitFormData) => {
    try {
      await cancelVisit.mutateAsync({ id: visitId, reason: data.cancellation_reason });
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
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="size-5 text-destructive" />
            Annuler la visite
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="text-sm text-muted-foreground bg-destructive/10 p-3 rounded">
              <strong>Attention:</strong> Cette action marquera la visite comme annulée. Vous
              devrez créer une nouvelle visite si vous souhaitez reprogrammer.
            </div>

            {/* Cancellation Reason */}
            <div className="space-y-2">
              <Label htmlFor="cancellation_reason">
                Raison de l'annulation <span className="text-destructive">*</span>
              </Label>
              <textarea
                id="cancellation_reason"
                {...register('cancellation_reason')}
                placeholder="Expliquez pourquoi la visite est annulée..."
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                aria-invalid={!!errors.cancellation_reason}
              />
              {errors.cancellation_reason && (
                <p className="text-sm text-destructive">{errors.cancellation_reason.message}</p>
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
              Retour
            </Button>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Confirmer l'annulation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

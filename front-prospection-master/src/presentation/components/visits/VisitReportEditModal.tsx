import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { VisitReport } from '@/domain/entities/visit.entity';
import { useUpdateReport } from '@/presentation/hooks/use-reports';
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
import { Loader2, Edit } from 'lucide-react';

const editReportSchema = z.object({
  title: z.string().min(1, 'Le titre est requis').max(255, 'Le titre est trop long'),
  content: z.string().min(1, 'Le contenu est requis'),
});

type EditReportFormData = z.infer<typeof editReportSchema>;

interface VisitReportEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: VisitReport;
}

export function VisitReportEditModal({ open, onOpenChange, report }: VisitReportEditModalProps) {
  const updateReport = useUpdateReport();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EditReportFormData>({
    resolver: zodResolver(editReportSchema),
    defaultValues: {
      title: report.title,
      content: report.content,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        title: report.title,
        content: report.content,
      });
    }
  }, [open, report, reset]);

  const onSubmit = async (data: EditReportFormData) => {
    try {
      await updateReport.mutateAsync({ id: report.id, data });
      onOpenChange(false);
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit className="size-5" />
            Modifier le compte-rendu
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            <div className="text-sm text-muted-foreground bg-muted p-3 rounded">
              <strong>Note:</strong> Vous pouvez modifier ce rapport dans les 24 heures suivant sa
              création.
            </div>

            {/* Report Title */}
            <div className="space-y-2">
              <Label htmlFor="title">
                Titre du compte-rendu <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                {...register('title')}
                placeholder="Ex: Visite de prospection - Présentation des produits"
                aria-invalid={!!errors.title}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            {/* Report Content */}
            <div className="space-y-2">
              <Label htmlFor="content">
                Contenu du compte-rendu <span className="text-destructive">*</span>
              </Label>
              <textarea
                id="content"
                {...register('content')}
                placeholder="Décrivez en détail le déroulement de la visite, les points discutés, les décisions prises, etc."
                className="flex min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
                aria-invalid={!!errors.content}
              />
              {errors.content && (
                <p className="text-sm text-destructive">{errors.content.message}</p>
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
              Enregistrer les modifications
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

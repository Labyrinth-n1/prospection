import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  createClientProductSchema,
  updateClientProductSchema,
  CreateClientProductFormData,
  UpdateClientProductFormData,
} from '@/domain/validation/product.schema';
import {
  useCreateClientProduct,
  useUpdateClientProduct,
  useProducts,
} from '@/presentation/hooks/use-products';
import { ClientProduct } from '@/domain/entities/product.entity';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';

interface ProductFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  clientId: number;
  clientProduct?: ClientProduct;
}

export function ProductFormModal({
  open,
  onOpenChange,
  mode,
  clientId,
  clientProduct,
}: ProductFormModalProps) {
  const createClientProduct = useCreateClientProduct();
  const updateClientProduct = useUpdateClientProduct();
  const { data: products, isLoading: isLoadingProducts } = useProducts({ is_active: true });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch,
  } = useForm<any>({
    resolver: zodResolver(
      mode === 'create' ? createClientProductSchema : updateClientProductSchema
    ),
    defaultValues:
      mode === 'edit' && clientProduct
        ? {
            ownership_status: clientProduct.ownership_status,
            competitor_name: clientProduct.competitor_name || '',
            acquisition_date: clientProduct.acquisition_date || '',
            notes: clientProduct.notes || '',
          }
        : {
            product_id: undefined,
            ownership_status: 'opportunity',
            competitor_name: '',
            acquisition_date: '',
            notes: '',
          },
  });

  const ownershipStatus = watch('ownership_status');
  const productId = watch('product_id');

  useEffect(() => {
    if (open && mode === 'edit' && clientProduct) {
      reset({
        ownership_status: clientProduct.ownership_status,
        competitor_name: clientProduct.competitor_name || '',
        acquisition_date: clientProduct.acquisition_date || '',
        notes: clientProduct.notes || '',
      });
    } else if (open && mode === 'create') {
      reset({
        product_id: undefined,
        ownership_status: 'opportunity',
        competitor_name: '',
        acquisition_date: '',
        notes: '',
      });
    }
  }, [open, mode, clientProduct, reset]);

  const onSubmit = async (data: CreateClientProductFormData | UpdateClientProductFormData) => {
    try {
      if (mode === 'create') {
        await createClientProduct.mutateAsync({
          clientId,
          data: data as CreateClientProductFormData,
        });
      } else if (clientProduct) {
        await updateClientProduct.mutateAsync({
          clientId,
          productId: clientProduct.id,
          data: data as UpdateClientProductFormData,
        });
      }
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Ajouter un produit' : 'Modifier le produit'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogBody className="space-y-4">
            {/* Product Selection (only for create mode) */}
            {mode === 'create' && (
              <div className="space-y-2">
                <Label htmlFor="product_id">
                  Produit <span className="text-destructive">*</span>
                </Label>
                {isLoadingProducts ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    <span>Chargement des produits...</span>
                  </div>
                ) : (
                  <Select
                    value={productId?.toString()}
                    onValueChange={(value) => setValue('product_id', parseInt(value))}
                  >
                    <SelectTrigger id="product_id" aria-invalid={!!(errors as any).product_id}>
                      <SelectValue placeholder="Sélectionner un produit" />
                    </SelectTrigger>
                    <SelectContent>
                      {products?.map((product) => (
                        <SelectItem key={product.id} value={product.id.toString()}>
                          {product.name} {product.code && `(${product.code})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {(errors as any).product_id && (
                  <p className="text-sm text-destructive">{String((errors as any).product_id.message)}</p>
                )}
              </div>
            )}

            {/* Product Name (display only for edit mode) */}
            {mode === 'edit' && clientProduct && (
              <div className="space-y-2">
                <Label>Produit</Label>
                <div className="rounded-md border border-input bg-muted px-3 py-2 text-sm">
                  {clientProduct.product_name}
                </div>
              </div>
            )}

            {/* Ownership Status */}
            <div className="space-y-2">
              <Label htmlFor="ownership_status">
                Statut de propriété <span className="text-destructive">*</span>
              </Label>
              <Select
                value={ownershipStatus}
                onValueChange={(value) =>
                  setValue(
                    'ownership_status',
                    value as 'owned_by_us' | 'owned_by_competitor' | 'opportunity'
                  )
                }
              >
                <SelectTrigger id="ownership_status" aria-invalid={!!errors.ownership_status}>
                  <SelectValue placeholder="Sélectionner le statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owned_by_us">Notre produit</SelectItem>
                  <SelectItem value="owned_by_competitor">Produit concurrent</SelectItem>
                  <SelectItem value="opportunity">Opportunité</SelectItem>
                </SelectContent>
              </Select>
              {errors.ownership_status && (
                <p className="text-sm text-destructive">{String(errors.ownership_status.message)}</p>
              )}
            </div>

            {/* Competitor Name (conditional) */}
            {ownershipStatus === 'owned_by_competitor' && (
              <div className="space-y-2">
                <Label htmlFor="competitor_name">
                  Nom du concurrent <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="competitor_name"
                  {...register('competitor_name')}
                  placeholder="Nom de l'entreprise concurrente"
                  aria-invalid={!!errors.competitor_name}
                />
                {errors.competitor_name && (
                  <p className="text-sm text-destructive">{String(errors.competitor_name.message)}</p>
                )}
              </div>
            )}

            {/* Acquisition Date */}
            <div className="space-y-2">
              <Label htmlFor="acquisition_date">Date d'acquisition</Label>
              <Input
                id="acquisition_date"
                type="date"
                {...register('acquisition_date')}
                aria-invalid={!!errors.acquisition_date}
              />
              {errors.acquisition_date && (
                <p className="text-sm text-destructive">{String(errors.acquisition_date.message)}</p>
              )}
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <textarea
                id="notes"
                {...register('notes')}
                placeholder="Notes supplémentaires..."
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs shadow-black/5 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50"
              />
              {errors.notes && <p className="text-sm text-destructive">{String(errors.notes.message)}</p>}
            </div>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="size-4 animate-spin" />}
              {mode === 'create' ? 'Ajouter le produit' : 'Enregistrer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

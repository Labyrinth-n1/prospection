import { useState } from 'react';
import { useClientProducts, useDeleteClientProduct } from '@/presentation/hooks/use-products';
import { ProductFormModal } from './ProductFormModal';
import { ProductOwnershipBadge } from './ProductOwnershipBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Loader2, AlertCircle, Pencil, Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ClientProduct, ProductOwnershipStatus } from '@/domain/entities/product.entity';

interface ProductsListProps {
  clientId: number;
}

export function ProductsList({ clientId }: ProductsListProps) {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ClientProduct | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<ClientProduct | null>(null);

  const { data: products, isLoading, error } = useClientProducts(clientId);
  const deleteClientProduct = useDeleteClientProduct();

  const handleEdit = (product: ClientProduct) => {
    setEditingProduct(product);
  };

  const handleDelete = async () => {
    if (!deletingProduct) return;

    try {
      await deleteClientProduct.mutateAsync({
        clientId,
        productId: deletingProduct.id,
      });
      setDeletingProduct(null);
    } catch (error) {
      // Error handling is done in the hook
      console.error('Delete error:', error);
    }
  };

  // Group products by ownership status
  const groupedProducts = products?.reduce(
    (acc, product) => {
      if (!acc[product.ownership_status]) {
        acc[product.ownership_status] = [];
      }
      acc[product.ownership_status].push(product);
      return acc;
    },
    {} as Record<ProductOwnershipStatus, ClientProduct[]>
  );

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Chargement des produits...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-6">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>
              Erreur lors du chargement des produits: {error.message}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  const renderProductGroup = (
    status: ProductOwnershipStatus,
    title: string,
    products: ClientProduct[]
  ) => {
    if (!products || products.length === 0) return null;

    return (
      <div key={status} className="space-y-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          {title}
        </h3>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-sm mb-1">{product.product_name}</h4>
                    {product.product_type && (
                      <p className="text-xs text-muted-foreground mb-2">{product.product_type}</p>
                    )}
                  </div>
                  <ProductOwnershipBadge status={product.ownership_status} />
                </div>

                {product.competitor_name && (
                  <div className="mb-2">
                    <p className="text-xs text-muted-foreground">Concurrent:</p>
                    <p className="text-sm font-medium">{product.competitor_name}</p>
                  </div>
                )}

                {product.acquisition_date && (
                  <div className="mb-2">
                    <p className="text-xs text-muted-foreground">Date d'acquisition:</p>
                    <p className="text-sm">
                      {new Date(product.acquisition_date).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                )}

                {product.notes && (
                  <div className="mb-3">
                    <p className="text-xs text-muted-foreground line-clamp-2">{product.notes}</p>
                  </div>
                )}

                <div className="flex gap-2 pt-2 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(product)}
                    className="flex-1"
                  >
                    <Pencil className="size-3 mr-1" />
                    Modifier
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingProduct(product)}
                    className="flex-1 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3 mr-1" />
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Produits</CardTitle>
            <Button onClick={() => setIsCreateModalOpen(true)} size="sm">
              <Plus className="size-4 mr-2" />
              Ajouter un produit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!products || products.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Aucun produit associé à ce client.</p>
              <p className="text-sm mt-2">Cliquez sur "Ajouter un produit" pour commencer.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {renderProductGroup(
                'owned_by_us',
                'Nos produits',
                groupedProducts?.owned_by_us || []
              )}
              {renderProductGroup(
                'owned_by_competitor',
                'Produits concurrents',
                groupedProducts?.owned_by_competitor || []
              )}
              {renderProductGroup(
                'opportunity',
                'Opportunités',
                groupedProducts?.opportunity || []
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Modal */}
      <ProductFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        mode="create"
        clientId={clientId}
      />

      {/* Edit Modal */}
      {editingProduct && (
        <ProductFormModal
          open={!!editingProduct}
          onOpenChange={(open) => !open && setEditingProduct(null)}
          mode="edit"
          clientId={clientId}
          clientProduct={editingProduct}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingProduct} onOpenChange={() => setDeletingProduct(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le produit "{deletingProduct?.product_name}" ?
              Cette action est irréversible.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

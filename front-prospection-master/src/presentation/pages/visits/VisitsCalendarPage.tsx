import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { List } from 'lucide-react';
import { VisitCalendar } from '@/presentation/components/visits/VisitCalendar';

export function VisitsCalendarPage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Calendrier des visites</h1>
          <p className="text-muted-foreground mt-1">Vue mensuelle de vos rendez-vous</p>
        </div>
        <Button variant="outline" onClick={() => navigate('/visits/list')}>
          <List className="size-4 mr-2" />
          Vue Liste
        </Button>
      </div>

      {/* Calendar */}
      <VisitCalendar />
    </div>
  );
}

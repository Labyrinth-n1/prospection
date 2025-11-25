import { useState } from 'react';
import { useVisits } from '@/presentation/hooks/use-visits';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  isAfter,
  startOfToday,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { Visit } from '@/domain/entities/visit.entity';

export function UpcomingVisitsCalendar() {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch visits for the current month (only upcoming visits)
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const today = startOfToday();

  const { data: visitsData } = useVisits({
    from_date: today.toISOString(),
    to_date: monthEnd.toISOString(),
    per_page: 100,
    status: 'PLANNED',
    include: 'client,focal_point',
  });

  const visits = visitsData?.data || [];

  // Get calendar days
  const calendarStart = startOfWeek(monthStart, { locale: fr });
  const calendarEnd = endOfWeek(monthEnd, { locale: fr });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Group visits by date
  const visitsByDate = visits.reduce((acc, visit) => {
    const dateKey = format(new Date(visit.scheduled_at), 'yyyy-MM-dd');
    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(visit);
    return acc;
  }, {} as Record<string, Visit[]>);

  const handlePreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleViewFullCalendar = () => {
    navigate('/visits/calendar');
  };

  const handleDayClick = (date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    const dayVisits = visitsByDate[dateKey] || [];
    
    if (dayVisits.length > 0) {
      setSelectedDate(date);
      setIsModalOpen(true);
    }
  };

  const handleVisitClick = (visitId: number) => {
    setIsModalOpen(false);
    navigate(`/visits/${visitId}`);
  };

  const getVisitsForDate = (date: Date): Visit[] => {
    const dateKey = format(date, 'yyyy-MM-dd');
    return visitsByDate[dateKey] || [];
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <div className="p-1.5 bg-primary/10 rounded-lg">
              <CalendarIcon className="size-5 text-primary" />
            </div>
            <div>
              <div className="text-lg">Visites à venir</div>
              <div className="text-xs font-normal text-muted-foreground capitalize">
                {format(currentMonth, 'MMMM yyyy', { locale: fr })}
              </div>
            </div>
          </CardTitle>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={handlePreviousMonth} className="h-8 w-8 p-0">
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleNextMonth} className="h-8 w-8 p-0">
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {/* Day headers */}
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, index) => (
            <div key={index} className="text-center text-xs font-semibold text-muted-foreground py-2">
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {calendarDays.map((day) => {
            const dayVisits = getVisitsForDate(day);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, new Date());
            const isPast = !isAfter(day, today) && !isToday;
            const hasVisits = dayVisits.length > 0;

            return (
              <button
                key={day.toISOString()}
                onClick={() => hasVisits && handleDayClick(day)}
                disabled={!hasVisits}
                className={`
                  group relative aspect-square p-1 rounded-lg text-xs font-medium transition-all duration-200
                  ${isCurrentMonth ? 'text-foreground' : 'text-muted-foreground/40'}
                  ${isToday ? 'bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20' : 'bg-card'}
                  ${isPast && !isToday ? 'opacity-40' : ''}
                  ${hasVisits && !isToday ? 'hover:bg-accent hover:scale-110 cursor-pointer hover:shadow-sm hover:z-10' : ''}
                  ${!hasVisits ? 'cursor-default' : ''}
                  ${hasVisits && !isToday ? 'border-2 border-primary/30' : 'border border-border'}
                `}
              >
                <div className="flex flex-col items-center justify-center h-full">
                  <span className={isToday ? 'font-bold' : ''}>{format(day, 'd')}</span>
                  {hasVisits && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
                      <div className="flex gap-0.5">
                        {dayVisits.slice(0, 3).map((visit, index) => (
                          <div
                            key={index}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isToday 
                                ? 'bg-primary-foreground' 
                                : visit.status === 'PLANNED'
                                ? 'bg-blue-500'
                                : visit.status === 'CLOSED'
                                ? 'bg-green-500'
                                : 'bg-red-500'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Tooltip on hover */}
                {hasVisits && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-20">
                    <div className="bg-popover text-popover-foreground text-xs rounded-lg shadow-lg p-2 whitespace-nowrap border">
                      <div className="font-semibold mb-1">{dayVisits.length} visite{dayVisits.length > 1 ? 's' : ''}</div>
                      {dayVisits.slice(0, 2).map((visit) => (
                        <div key={visit.id} className="text-xs opacity-90">
                          {format(new Date(visit.scheduled_at), 'HH:mm')} - {visit.client?.name?.slice(0, 15) || 'Client'}
                        </div>
                      ))}
                      {dayVisits.length > 2 && (
                        <div className="text-xs opacity-70 mt-1">+{dayVisits.length - 2} autre{dayVisits.length - 2 > 1 ? 's' : ''}</div>
                      )}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Stats */}
        <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-muted-foreground">{visits.filter(v => v.status === 'PLANNED').length} planifiée{visits.filter(v => v.status === 'PLANNED').length > 1 ? 's' : ''}</span>
          </div>
          <div className="text-muted-foreground font-medium">{visits.length} total</div>
        </div>

        {/* View Full Calendar Button */}
        <div className="mt-3">
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2 hover:bg-primary hover:text-primary-foreground transition-colors"
            onClick={handleViewFullCalendar}
          >
            <CalendarIcon className="size-4" />
            Voir le calendrier complet
          </Button>
        </div>
      </CardContent>

      {/* Modal des visites du jour */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarIcon className="size-5 text-primary" />
              Visites du {selectedDate && format(selectedDate, 'EEEE d MMMM yyyy', { locale: fr })}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-4">
            {selectedDate && getVisitsForDate(selectedDate).map((visit) => (
              <button
                key={visit.id}
                onClick={() => handleVisitClick(visit.id)}
                className="w-full text-left p-4 rounded-lg border-2 border-slate-200 dark:border-slate-800 hover:border-primary hover:bg-accent transition-all duration-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    {/* Client Name */}
                    <div className="flex items-center gap-2">
                      <User className="size-4 text-primary" />
                      <h4 className="font-semibold text-lg">{visit.client?.name || `Client #${visit.client_id}`}</h4>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="size-4" />
                      <span>{format(new Date(visit.scheduled_at), 'HH:mm')}</span>
                    </div>

                    {/* Location */}
                    {visit.client?.city && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="size-4" />
                        <span>{visit.client.city}</span>
                      </div>
                    )}

                    {/* Focal Point */}
                    {visit.focal_point && (
                      <div className="text-sm text-muted-foreground">
                        Contact: {visit.focal_point.first_name} {visit.focal_point.last_name}
                      </div>
                    )}
                  </div>

                  {/* Status Badge */}
                  <Badge 
                    variant={visit.status === 'PLANNED' ? 'primary' : visit.status === 'CLOSED' ? 'success' : 'destructive'}
                    className="shrink-0"
                  >
                    {visit.status === 'PLANNED' ? 'Planifiée' : visit.status === 'CLOSED' ? 'Terminée' : 'Annulée'}
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

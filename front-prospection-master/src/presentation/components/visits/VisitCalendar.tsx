import { useState } from 'react';
import { useVisits } from '@/presentation/hooks/use-visits';
import { Visit } from '@/domain/entities/visit.entity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { VisitFormModal } from './VisitFormModal';
import { DayVisitsModal } from './DayVisitsModal';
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
  isToday,
  isPast,
} from 'date-fns';
import { fr } from 'date-fns/locale';

export function VisitCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDayModalOpen, setIsDayModalOpen] = useState(false);

  // Fetch visits for the current month
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  const { data: visitsData } = useVisits({
    from_date: monthStart.toISOString(),
    to_date: monthEnd.toISOString(),
    per_page: 1000, // Get all visits for the month
    include: 'client,focal_point', // Include client and focal point data
  });

  const visits = visitsData?.data || [];

  // Get calendar days (including days from previous/next month to fill the grid)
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

  const handleToday = () => {
    setCurrentMonth(new Date());
  };

  const handleDateClick = (date: Date) => {
    const dayVisits = getVisitsForDate(date);
    setSelectedDate(date);
    
    // Si la date a des visites, ouvrir le modal
    if (dayVisits.length > 0) {
      setIsDayModalOpen(true);
    }
  };

  const handleCreateVisit = () => {
    setIsCreateModalOpen(true);
  };

  const getVisitsForDate = (date: Date): Visit[] => {
    const dateKey = format(date, 'yyyy-MM-dd');
    return visitsByDate[dateKey] || [];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLANNED':
        return 'bg-blue-500/10 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-800';
      case 'CLOSED':
        return 'bg-green-500/10 text-green-700 border-green-200 dark:bg-green-500/20 dark:text-green-300 dark:border-green-800';
      case 'CANCELLED':
        return 'bg-red-500/10 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-800';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200 dark:bg-gray-500/20 dark:text-gray-300 dark:border-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <Card className="shadow-lg">
        <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 border-b">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <CalendarIcon className="size-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-2xl capitalize">
                  {format(currentMonth, 'MMMM yyyy', { locale: fr })}
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {visits.length} visite{visits.length > 1 ? 's' : ''} ce mois
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={handleToday} className="gap-2">
                <Clock className="size-4" />
                Aujourd'hui
              </Button>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={handlePreviousMonth}>
                  <ChevronLeft className="size-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={handleNextMonth}>
                  <ChevronRight className="size-4" />
                </Button>
              </div>
              <Button size="sm" onClick={handleCreateVisit} className="gap-2">
                <Plus className="size-4" />
                Nouvelle visite
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {/* Legend */}
          <div className="flex flex-wrap gap-4 mb-6 pb-4 border-b">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-sm text-muted-foreground">Planifiée</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-sm text-muted-foreground">Terminée</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm text-muted-foreground">Annulée</span>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-3">
            {/* Day headers */}
            {['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map((day) => (
              <div key={day} className="text-center py-3">
                <div className="text-sm font-semibold text-foreground hidden sm:block">{day}</div>
                <div className="text-sm font-semibold text-foreground sm:hidden">{day.slice(0, 3)}</div>
              </div>
            ))}

            {/* Calendar days */}
            {calendarDays.map((day) => {
              const dayVisits = getVisitsForDate(day);
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isDayToday = isToday(day);
              const isDayPast = isPast(day) && !isDayToday;
              const isSelected = selectedDate && isSameDay(day, selectedDate);
              const hasVisits = dayVisits.length > 0;

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => handleDateClick(day)}
                  className={`
                    group relative min-h-[120px] p-3 rounded-xl border-2 transition-all duration-200 text-left
                    ${isCurrentMonth ? 'bg-card' : 'bg-muted/30'}
                    ${isDayToday ? 'border-primary shadow-lg shadow-primary/20 bg-primary/5' : 'border-border'}
                    ${isSelected ? 'ring-2 ring-primary ring-offset-2' : ''}
                    ${isDayPast && !hasVisits ? 'opacity-50' : ''}
                    ${hasVisits ? 'hover:shadow-md hover:scale-[1.02] cursor-pointer' : 'hover:bg-accent/50'}
                    ${!isCurrentMonth ? 'opacity-40' : ''}
                  `}
                >
                  {/* Day number */}
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`
                        inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold transition-colors
                        ${isDayToday 
                          ? 'bg-primary text-primary-foreground shadow-sm' 
                          : isCurrentMonth 
                          ? 'text-foreground group-hover:bg-accent' 
                          : 'text-muted-foreground'
                        }
                      `}
                    >
                      {format(day, 'd')}
                    </span>
                    {hasVisits && (
                      <Badge variant="secondary" className="text-xs px-2 py-0.5">
                        {dayVisits.length}
                      </Badge>
                    )}
                  </div>

                  {/* Visits */}
                  <div className="space-y-1.5">
                    {dayVisits.slice(0, 3).map((visit) => (
                      <div
                        key={visit.id}
                        className={`
                          text-xs p-2 rounded-lg border transition-all
                          ${getStatusColor(visit.status)}
                          hover:scale-[1.02] cursor-pointer
                        `}
                      >
                        <div className="flex items-center gap-1 mb-0.5">
                          <Clock className="size-3 opacity-70" />
                          <span className="font-medium">{format(new Date(visit.scheduled_at), 'HH:mm')}</span>
                        </div>
                        <div className="truncate font-medium">
                          {visit.client?.name || `Client #${visit.client_id}`}
                        </div>
                      </div>
                    ))}
                    {dayVisits.length > 3 && (
                      <div className="text-xs text-center py-1 text-muted-foreground font-medium bg-muted/50 rounded-lg">
                        +{dayVisits.length - 3} autre{dayVisits.length - 3 > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>

                  {/* Empty state for current day */}
                  {isDayToday && !hasVisits && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs text-muted-foreground">Aucune visite</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Day Visits Modal */}
      <DayVisitsModal
        open={isDayModalOpen}
        onOpenChange={setIsDayModalOpen}
        date={selectedDate}
        visits={selectedDate ? getVisitsForDate(selectedDate) : []}
      />

      {/* Create Visit Modal */}
      <VisitFormModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        mode="create"
      />
    </div>
  );
}

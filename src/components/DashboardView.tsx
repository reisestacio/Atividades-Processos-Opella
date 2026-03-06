import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Demand, STATUS_LABELS, PRIORITY_LABELS } from '@/types/demand';
import { AlertTriangle, CheckCircle, Clock, TrendingUp } from 'lucide-react';

interface DashboardViewProps {
  demands: Demand[];
  typeLabels?: Record<string, string>;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--accent))',
  'hsl(var(--warning))',
  'hsl(var(--success))',
  'hsl(var(--destructive))',
  'hsl(var(--info))',
  'hsl(var(--muted-foreground))',
];

export function DashboardView({ demands, typeLabels = {} }: DashboardViewProps) {
  const activeDemands = useMemo(() => demands.filter((d) => !d.archived), [demands]);

  const stats = useMemo(() => {
    const overdue = activeDemands.filter(
      (d) => d.status !== 'done' && new Date(d.dueDate) < new Date()
    ).length;
    const todo = activeDemands.filter((d) => d.status === 'todo').length;
    const inProgress = activeDemands.filter((d) => d.status === 'in_progress').length;
    const done = activeDemands.filter((d) => d.status === 'done').length;
    return { overdue, todo, inProgress, done, total: activeDemands.length };
  }, [activeDemands]);

  const byStatus = useMemo(() => [
    { name: STATUS_LABELS.todo, value: stats.todo },
    { name: STATUS_LABELS.in_progress, value: stats.inProgress },
    { name: STATUS_LABELS.done, value: stats.done },
  ], [stats]);

  const byClient = useMemo(() => {
    const map: Record<string, number> = {};
    activeDemands.forEach((d) => {
      map[d.client] = (map[d.client] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [activeDemands]);

  const byType = useMemo(() => {
    const map: Record<string, number> = {};
    activeDemands.forEach((d) => {
      const label = typeLabels[d.type] || d.type;
      map[label] = (map[label] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [activeDemands, typeLabels]);

  const byPriority = useMemo(() => {
    const map: Record<string, number> = {};
    activeDemands.forEach((d) => {
      map[PRIORITY_LABELS[d.priority]] = (map[PRIORITY_LABELS[d.priority]] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [activeDemands]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={<Clock size={20} />} label="A Fazer" value={stats.todo} color="text-info" />
        <StatCard icon={<TrendingUp size={20} />} label="Em Progresso" value={stats.inProgress} color="text-warning" />
        <StatCard icon={<CheckCircle size={20} />} label="Concluídas" value={stats.done} color="text-success" />
        <StatCard icon={<AlertTriangle size={20} />} label="Atrasadas" value={stats.overdue} color="text-destructive" />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ChartCard title="Por Status">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => e.name}>
                {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Por Cliente">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byClient} layout="vertical" margin={{ left: 60 }}>
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Por Tipo">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={byType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => e.name}>
                {byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Por Prioridade">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byPriority} margin={{ left: 20 }}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {byPriority.map((entry, i) => {
                  const colorMap: Record<string, string> = {
                    'Alta': 'hsl(var(--destructive))',
                    'Média': 'hsl(var(--warning))',
                    'Baixa': 'hsl(var(--success))',
                  };
                  return <Cell key={i} fill={colorMap[entry.name] || COLORS[i]} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div className="bg-card rounded-xl p-4 border border-border">
      <div className={`mb-2 ${color}`}>{icon}</div>
      <p className="text-2xl font-display font-bold text-card-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card rounded-xl p-5 border border-border">
      <h3 className="font-display font-semibold text-sm text-card-foreground mb-4">{title}</h3>
      {children}
    </div>
  );
}

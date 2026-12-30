"use client";

import { useEffect, useState, useMemo } from 'react';
import { BarChart3, CheckCircle, AlertCircle, Wrench } from 'lucide-react';
import { incidentManager, type Incident } from '@/lib/data-manager';
import type { Service } from '@/lib/types';

import StatsCard from '@/components/dashboard/stats-card';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RefreshCw } from 'lucide-react';

import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart";
import { BarChart, PieChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Pie, Cell } from "recharts";

const SEVERITY_COLORS = {
  critical: "hsl(var(--destructive))",
  high: "hsl(var(--warning))",
  medium: "hsl(var(--info))",
  low: "hsl(var(--success))",
};

export default function Dashboard({ initialIncidents, availableServices }: { initialIncidents: Incident[], availableServices: Service[] }) {
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [timeRange, setTimeRange] = useState('7d');
  const [isAutoRefresh, setIsAutoRefresh] = useState(false);

  useEffect(() => {
    const handleUpdate = (newIncidents: Incident[]) => {
      setIncidents([...newIncidents]);
    };

    incidentManager.subscribe(handleUpdate);
    if(isAutoRefresh) {
      incidentManager.start();
    } else {
      incidentManager.stop();
    }

    return () => {
      incidentManager.unsubscribe(handleUpdate);
      incidentManager.stop();
    };
  }, [isAutoRefresh]);

  const filteredIncidents = useMemo(() => {
    const now = new Date();
    const daysToSubtract = {
      '24h': 1,
      '7d': 7,
      '30d': 30,
      '90d': 90,
      'all': 3650, // ~10 years
    }[timeRange] || 7;
    
    const cutoffDate = new Date(new Date().setDate(new Date().getDate() - daysToSubtract));
    return incidents.filter(inc => new Date(inc.createdAt) >= cutoffDate);
  }, [incidents, timeRange]);

  const totalIncidents = filteredIncidents.length;
  const resolvedIncidents = filteredIncidents.filter(inc => inc.status === 'resolved').length;
  const unresolvedIncidents = totalIncidents - resolvedIncidents;
  const meanTimeToResolution = useMemo(() => {
    const resolved = filteredIncidents.filter(inc => inc.status === 'resolved' && inc.resolvedAt);
    if (resolved.length === 0) return 'N/A';
    const totalTime = resolved.reduce((acc, inc) => {
      return acc + (new Date(inc.resolvedAt!).getTime() - new Date(inc.createdAt).getTime());
    }, 0);
    const avgMs = totalTime / resolved.length;
    const hours = Math.floor(avgMs / 3600000);
    const minutes = Math.round((avgMs % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  }, [filteredIncidents]);
  
  const incidentsBySeverity = useMemo(() => {
     const data = filteredIncidents.reduce((acc, incident) => {
        acc[incident.severity] = (acc[incident.severity] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    return Object.entries(data).map(([name, value]) => ({ name, value, fill: SEVERITY_COLORS[name as keyof typeof SEVERITY_COLORS] }));
  }, [filteredIncidents]);
  
   const incidentsByService = useMemo(() => {
     const data = filteredIncidents.reduce((acc, incident) => {
        const serviceName = incident.service || "Unknown";
        acc[serviceName] = (acc[serviceName] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);
    return Object.entries(data).map(([name, value]) => ({ name, value })).sort((a,b) => b.value-a.value).slice(0,5);
  }, [filteredIncidents]);

  const chartConfigSeverity = {
      value: { label: "Incidents" },
      critical: { label: "Critical", color: "hsl(var(--destructive))" },
      high: { label: "High", color: "hsl(var(--warning))" },
      medium: { label: "Medium", color: "hsl(var(--info))" },
      low: { label: "Low", color: "hsl(var(--success))" },
  };

  const chartConfigService = {
      value: { label: 'Incidents' },
      incidents: {
        label: "Incidents",
        color: "hsl(var(--primary))",
      },
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Switch id="auto-refresh" checked={isAutoRefresh} onCheckedChange={setIsAutoRefresh} />
            <Label htmlFor="auto-refresh" className="flex items-center gap-2">
              <RefreshCw className={`h-4 w-4 ${isAutoRefresh ? 'animate-spin' : ''}`} />
              Auto-Refresh
            </Label>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">24 hours</SelectItem>
              <SelectItem value="7d">7 days</SelectItem>
              <SelectItem value="30d">30 days</SelectItem>
              <SelectItem value="90d">90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Incidents"
          value={totalIncidents.toString()}
          icon={<BarChart3 className="h-4 w-4 text-muted-foreground" />}
          description="In selected time range"
        />
        <StatsCard
          title="Resolved"
          value={resolvedIncidents.toString()}
          icon={<CheckCircle className="h-4 w-4 text-success" />}
          description={totalIncidents > 0 ? `${((resolvedIncidents / totalIncidents) * 100).toFixed(0)}% resolved` : `N/A`}
        />
        <StatsCard
          title="Active Incidents"
          value={unresolvedIncidents.toString()}
          icon={<AlertCircle className="h-4 w-4 text-destructive" />}
          description="Currently under investigation"
        />
        <StatsCard
          title="MTTR"
          value={meanTimeToResolution}
          icon={<Wrench className="h-4 w-4 text-muted-foreground" />}
          description="Mean time to resolution"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
            <CardHeader>
                <CardTitle>Incidents by Service</CardTitle>
                <CardDescription>Top 5 affected services in the selected time range.</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer config={chartConfigService} className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={incidentsByService} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" dataKey="value" />
                            <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={100} />
                            <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
                            <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
        <Card className="lg:col-span-3">
            <CardHeader>
                <CardTitle>Incidents by Severity</CardTitle>
                 <CardDescription>Distribution of incident severity levels.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfigSeverity} className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Tooltip content={<ChartTooltipContent nameKey="name" />} />
                            <Pie data={incidentsBySeverity} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} labelLine={false} >
                                {incidentsBySeverity.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Pie>
                             <ChartLegend content={<ChartLegendContent />} />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/ui/Sidebar";
import Header from "@/components/ui/Header";
import { useSidebar } from "@/lib/sidebar-context";
import { createClient } from "@/lib/supabase/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { SupabaseClient, User } from '@supabase/supabase-js';

interface Project {
  id: string;
  created_at: string;
  updated_at: string;
  title?: string;
  art_style?: string;
  creation_progress?: {
    current_step: string;
  };
}

interface Character {
  id: string;
  name: string;
  created_at: string;
  is_hdr: boolean;
}

interface Environment {
  id: string;
  created_at: string;
}

interface Page {
  id: string;
  page_number: number;
  project_id: string;
}

interface Panel {
  id: string;
  panel_number: number;
  created_at: string;
  page_id: string;
}

interface Generation {
  created_at: string;
  type: 'character' | 'environment' | 'panel';
}

interface AnalyticsData {
  totalProjects: number;
  totalCharacters: number;
  totalEnvironments: number;
  totalPanels: number;
  totalGenerations: number;
  hdrGenerations: number;
  completedProjects: number;
  avgProjectCompletionTime: number;
  generationsByDay: { 
    date: string; 
    count: number;
    characters: number;
    environments: number;
    panels: number;
  }[];
  topArtStyles: { style: string; count: number }[];
  recentActivity: {
    id: string;
    type: string;
    action: string;
    timestamp: string;
    details: string;
  }[];
  storageUsed: number;
  consistencyReferences: number;
  studioPresets: number;
}

export default function AnalyticsPage() {
  const router = useRouter();
  const { isMinimized } = useSidebar();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "all">("30d");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    }
  }, [user, timeRange]);

  const checkAuth = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/");
      return;
    }

    setUser(user);
    setLoading(false);
  };

  const loadAnalytics = async () => {
    if (!user) return;
    
    setRefreshing(true);
    try {
      const supabase = createClient();

      let dateFilter = new Date();
      if (timeRange === "7d") dateFilter.setDate(dateFilter.getDate() - 7);
      else if (timeRange === "30d") dateFilter.setDate(dateFilter.getDate() - 30);
      else if (timeRange === "90d") dateFilter.setDate(dateFilter.getDate() - 90);
      else dateFilter = new Date(0);

      const { data: projects, count: projectCount } = await supabase
        .from("projects")
        .select("*", { count: "exact" })
        .eq("user_id", user.id)
        .gte("created_at", dateFilter.toISOString());

      const { data: characters, count: characterCount } = await supabase
        .from("characters")
        .select("created_at, is_hdr", { count: "exact" })
        .eq("user_id", user.id)
        .gte("created_at", dateFilter.toISOString());

      const { data: environments, count: environmentCount } = await supabase
        .from("environments")
        .select("created_at", { count: "exact" })
        .eq("user_id", user.id)
        .gte("created_at", dateFilter.toISOString());

      const projectIds = projects?.map((p: Project) => p.id) || [];
      let panels: Panel[] = [];
      let panelCount = 0;

      if (projectIds.length > 0) {
        const { data: pagesData } = await supabase
          .from("pages")
          .select("id")
          .in("project_id", projectIds);

        const pageIds = pagesData?.map((p: { id: string }) => p.id) || [];

        if (pageIds.length > 0) {
          const { data: panelsData, count: fetchedPanelCount } = await supabase
            .from("panels")
            .select("id, panel_number, page_id, created_at", { count: "exact" })
            .in("page_id", pageIds)
            .gte("created_at", dateFilter.toISOString());

          panels = panelsData || [];
          panelCount = fetchedPanelCount || 0;
        }
      }

      const hdrCount = characters?.filter((c) => c.is_hdr).length || 0;

      const completedProjects = projects?.filter(
        (p: Project) => p.creation_progress?.current_step === "complete"
      ).length || 0;

      const allGenerations: Generation[] = [
        ...(characters || []).map((c) => ({ created_at: c.created_at, type: 'character' as const })),
        ...(environments || []).map((e) => ({ created_at: e.created_at, type: 'environment' as const })),
        ...(panels || []).map((p) => ({ created_at: p.created_at, type: 'panel' as const }))
      ];

      const generationsByDay = buildGenerationsByDay(allGenerations, timeRange);

      const artStyleCounts: { [key: string]: number } = {};
      projects?.forEach((p: Project) => {
        if (p.art_style) {
          artStyleCounts[p.art_style] = (artStyleCounts[p.art_style] || 0) + 1;
        }
      });

      const topArtStyles = Object.entries(artStyleCounts)
        .map(([style, count]) => ({ style, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      if (topArtStyles.length === 0) {
        topArtStyles.push(
          { style: "No data yet", count: 0 },
          { style: "Create projects", count: 0 },
          { style: "to see styles", count: 0 }
        );
      }

      const completedProjectsWithTime = projects?.filter(
        (p: Project) => p.creation_progress?.current_step === "complete" && p.created_at && p.updated_at
      ) || [];

      let avgCompletionTime = 0;
      if (completedProjectsWithTime.length > 0) {
        const totalMinutes = completedProjectsWithTime.reduce((sum: number, p: Project) => {
          const start = new Date(p.created_at).getTime();
          const end = new Date(p.updated_at).getTime();
          return sum + (end - start) / 60000;
        }, 0);
        avgCompletionTime = Math.round(totalMinutes / completedProjectsWithTime.length);
      }

      const recentActivity = await generateRecentActivity(supabase, user.id);

      const { count: refCount } = await supabase
        .from("consistency_references")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      const { count: presetCount } = await supabase
        .from("studio_presets")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      setAnalytics({
        totalProjects: projectCount || 0,
        totalCharacters: characterCount || 0,
        totalEnvironments: environmentCount || 0,
        totalPanels: panelCount || 0,
        totalGenerations: (characterCount || 0) + (environmentCount || 0) + (panelCount || 0),
        hdrGenerations: hdrCount,
        completedProjects: completedProjects,
        avgProjectCompletionTime: avgCompletionTime,
        generationsByDay: generationsByDay,
        topArtStyles: topArtStyles,
        recentActivity: recentActivity,
        storageUsed: 0,
        consistencyReferences: refCount || 0,
        studioPresets: presetCount || 0,
      });
    } catch (err) {
      setAnalytics(null);
    } finally {
      setRefreshing(false);
    }
  };

  const buildGenerationsByDay = (generations: Generation[], range: string) => {
    const days = range === "7d" ? 7 : range === "30d" ? 30 : range === "90d" ? 90 : 365;
    const data: { date: string; count: number; characters: number; environments: number; panels: number }[] = [];
    const now = new Date();
    const countsByDate: { [key: string]: { total: number; characters: number; environments: number; panels: number } } = {};

    generations.forEach((gen) => {
      const date = new Date(gen.created_at);
      const dateKey = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      
      if (!countsByDate[dateKey]) {
        countsByDate[dateKey] = { total: 0, characters: 0, environments: 0, panels: 0 };
      }
      
      countsByDate[dateKey].total += 1;
      if (gen.type === 'character') countsByDate[dateKey].characters += 1;
      else if (gen.type === 'environment') countsByDate[dateKey].environments += 1;
      else if (gen.type === 'panel') countsByDate[dateKey].panels += 1;
    });

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateKey = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const dayCounts = countsByDate[dateKey] || { total: 0, characters: 0, environments: 0, panels: 0 };
      data.push({
        date: dateKey,
        count: dayCounts.total,
        characters: dayCounts.characters,
        environments: dayCounts.environments,
        panels: dayCounts.panels,
      });
    }

    return data;
  };

  const generateRecentActivity = async (supabase: SupabaseClient, userId: string) => {
    const activity: Array<{
      id: string;
      type: string;
      action: string;
      timestamp: string;
      details: string;
    }> = [];

    const { data: projects } = await supabase
      .from("projects")
      .select("id, title, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(3);

    projects?.forEach((p: { id: string; title?: string; created_at: string }) => {
      activity.push({
        id: p.id,
        type: "project",
        action: "Created project",
        timestamp: p.created_at,
        details: p.title || 'Untitled Project',
      });
    });

    const { data: characters } = await supabase
      .from("characters")
      .select("id, name, created_at, is_hdr")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(3);

    characters?.forEach((c: { id: string; name: string; created_at: string; is_hdr?: boolean }) => {
      activity.push({
        id: c.id,
        type: "character",
        action: "Generated character",
        timestamp: c.created_at,
        details: `${c.name}${c.is_hdr ? " (HDR)" : ""}`,
      });
    });

    const { data: userProjects } = await supabase
      .from("projects")
      .select("id")
      .eq("user_id", userId);

    const projectIds = userProjects?.map((p: { id: string }) => p.id) || [];

    if (projectIds.length > 0) {
      const { data: pages } = await supabase
        .from("pages")
        .select("id, page_number, project_id")
        .in("project_id", projectIds);

      const pageIds = pages?.map((p: { id: string; page_number: number; project_id: string }) => p.id) || [];
      const pageProjectMap = pages?.reduce((acc: Record<string, { id: string; page_number: number; project_id: string }>, p: { id: string; page_number: number; project_id: string }) => {
        acc[p.id] = p;
        return acc;
      }, {} as Record<string, { id: string; page_number: number; project_id: string }>) || {};

      if (pageIds.length > 0) {
        const { data: panels } = await supabase
          .from("panels")
          .select("id, panel_number, created_at, page_id")
          .in("page_id", pageIds)
          .order("created_at", { ascending: false })
          .limit(5);

        panels?.forEach((panel: { id: string; panel_number: number; created_at: string; page_id: string }) => {
          const page = pageProjectMap[panel.page_id];
          activity.push({
            id: panel.id,
            type: "panel",
            action: "Generated panel",
            timestamp: panel.created_at,
            details: `Panel ${panel.panel_number}${page ? `, Page ${page.page_number}` : ""}`,
          });
        });
      }
    }

    activity.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return activity.slice(0, 10);
  };

  const getMaxCount = () => {
    if (!analytics) return 0;
    return Math.max(...analytics.generationsByDay.map((d) => d.count));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-foreground text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className={`transition-all duration-300 ${isMinimized ? "ml-20" : "ml-64"}`}>
        <Header title="Analytics" subtitle="Track your creative journey" />

        <main className="p-4 sm:p-6 lg:p-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6 lg:mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-accent-magenta via-accent-cyan to-accent-magenta flex items-center justify-center">
                <svg className="w-6 h-6 text-background" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-4xl font-black text-foreground uppercase tracking-wide">
                  Analytics Dashboard
                </h1>
                <p className="text-foreground/60">Track your creative journey and productivity</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 w-full lg:w-auto">
              {["7d", "30d", "90d", "all"].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range as any)}
                  className={`px-3 sm:px-4 py-2 font-bold uppercase text-xs sm:text-sm transition-all ${
                    timeRange === range
                      ? "bg-accent-magenta text-background"
                      : "bg-foreground/5 text-foreground/60 hover:text-foreground"
                  }`}
                >
                  {range === "all" ? "All Time" : range.toUpperCase()}
                </button>
              ))}
              <button
                onClick={loadAnalytics}
                disabled={refreshing}
                className="px-4 py-2 bg-accent-cyan text-background font-bold uppercase text-sm hover:bg-accent-cyan/90 disabled:bg-foreground/20 transition-all flex items-center gap-2"
              >
                <svg className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                REFRESH
              </button>
            </div>
          </div>

          {analytics && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 lg:mb-8">
                <div className="bg-gradient-to-br from-accent-magenta/10 to-accent-magenta/5 border-2 border-accent-magenta/20 p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-foreground/60 uppercase tracking-wide">Total Projects</h3>
                    <svg className="w-8 h-8 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <p className="text-4xl font-black text-foreground mb-1">{analytics.totalProjects}</p>
                  <p className="text-xs text-foreground/60">
                    {analytics.completedProjects} completed ({Math.round((analytics.completedProjects / analytics.totalProjects) * 100) || 0}%)
                  </p>
                </div>

                <div className="bg-gradient-to-br from-accent-cyan/10 to-accent-cyan/5 border-2 border-accent-cyan/20 p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-foreground/60 uppercase tracking-wide">Total Generations</h3>
                    <svg className="w-8 h-8 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <p className="text-4xl font-black text-foreground mb-1">{analytics.totalGenerations}</p>
                  <div className="flex gap-2 text-xs text-foreground/60">
                    <span>{analytics.totalCharacters} chars</span>
                    <span>•</span>
                    <span>{analytics.totalEnvironments} envs</span>
                    <span>•</span>
                    <span>{analytics.totalPanels} panels</span>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border-2 border-yellow-500/20 p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-foreground/60 uppercase tracking-wide">HDR Generations</h3>
                    <svg className="w-8 h-8 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
                    </svg>
                  </div>
                  <p className="text-4xl font-black text-foreground mb-1">{analytics.hdrGenerations}</p>
                  <p className="text-xs text-foreground/60">
                    {Math.round((analytics.hdrGenerations / analytics.totalGenerations) * 100) || 0}% of all generations
                  </p>
                </div>

                <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-2 border-green-500/20 p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-foreground/60 uppercase tracking-wide">Avg Completion</h3>
                    <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-4xl font-black text-foreground mb-1">{analytics.avgProjectCompletionTime}</p>
                  <p className="text-xs text-foreground/60">minutes per project</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 lg:mb-8">
                <div className="bg-foreground/5 border-2 border-foreground/10 p-4 sm:p-6">
                  <h3 className="text-lg sm:text-xl font-black text-foreground mb-4 sm:mb-6 uppercase tracking-wide">
                    Generations Over Time
                  </h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <AreaChart data={analytics.generationsByDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="rgb(236, 72, 153)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="rgb(34, 211, 238)" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis 
                        dataKey="date" 
                        stroke="rgba(255,255,255,0.4)" 
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="rgba(255,255,255,0.4)" 
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgb(236, 72, 153)', 
                          border: 'none',
                          borderRadius: '0',
                          padding: '8px 12px'
                        }}
                        labelStyle={{ color: 'white', fontWeight: 'bold', marginBottom: '4px' }}
                        formatter={(value: number, name: string, props?: any) => {
                          const payload = props?.payload;
                          if (!payload) return [value, ''];
                          return [
                            <div key="breakdown" style={{ color: 'white', fontSize: '12px' }}>
                              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{payload.count} Total Generations</div>
                              {payload.characters > 0 && <div>• {payload.characters} Characters</div>}
                              {payload.environments > 0 && <div>• {payload.environments} Environments</div>}
                              {payload.panels > 0 && <div>• {payload.panels} Panels</div>}
                            </div>,
                            ''
                          ];
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="count" 
                        stroke="rgb(236, 72, 153)" 
                        strokeWidth={3}
                        fill="url(#colorCount)"
                        animationDuration={1000}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="bg-foreground/5 border-2 border-foreground/10 p-4 sm:p-6 overflow-hidden">
                  <h3 className="text-lg sm:text-xl font-black text-foreground mb-4 sm:mb-6 uppercase tracking-wide">
                    Top Art Styles
                  </h3>
                  <div className="space-y-4">
                    {analytics.topArtStyles.map((style, index) => {
                      const maxCount = analytics.topArtStyles[0].count;
                      const percentage = (style.count / maxCount) * 100;
                      return (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-foreground">{style.style}</span>
                            <span className="text-sm text-foreground/60">{style.count} uses</span>
                          </div>
                          <div className="h-3 bg-foreground/10 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-accent-magenta to-accent-cyan transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                <div className="lg:col-span-2 bg-foreground/5 border-2 border-foreground/10 p-4 sm:p-6 overflow-hidden">
                  <h3 className="text-lg sm:text-xl font-black text-foreground mb-4 sm:mb-6 uppercase tracking-wide flex items-center gap-2">
                    <svg className="w-5 h-5 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Recent Activity
                  </h3>
                  <div className="space-y-3">
                    {analytics.recentActivity.length === 0 ? (
                      <p className="text-foreground/40 text-center py-8">No recent activity</p>
                    ) : (
                      analytics.recentActivity.map((activity) => (
                        <div
                          key={activity.id}
                          className="flex items-center gap-4 p-3 bg-background border-l-4 border-accent-cyan hover:bg-foreground/5 transition-all"
                        >
                          <div className="w-10 h-10 bg-accent-cyan/10 flex items-center justify-center flex-shrink-0">
                            {activity.type === "project" ? (
                              <svg className="w-5 h-5 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                              </svg>
                            ) : activity.type === "character" ? (
                              <svg className="w-5 h-5 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                            ) : (
                              <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5z" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-bold text-foreground">{activity.action}</p>
                            <p className="text-xs text-foreground/60">{activity.details}</p>
                          </div>
                          <p className="text-xs text-foreground/40 whitespace-nowrap">
                            {new Date(activity.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="bg-foreground/5 border-2 border-foreground/10 p-4 sm:p-6">
                  <h3 className="text-xl font-black text-foreground mb-6 uppercase tracking-wide">Quick Stats</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-background">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-accent-magenta/10 flex items-center justify-center">
                          <svg className="w-4 h-4 text-accent-magenta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-foreground">Characters</span>
                      </div>
                      <span className="text-lg font-black text-foreground">{analytics.totalCharacters}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-background">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-accent-cyan/10 flex items-center justify-center">
                          <svg className="w-4 h-4 text-accent-cyan" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-foreground">Environments</span>
                      </div>
                      <span className="text-lg font-black text-foreground">{analytics.totalEnvironments}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-background">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-500/10 flex items-center justify-center">
                          <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5z" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-foreground">Panels</span>
                      </div>
                      <span className="text-lg font-black text-foreground">{analytics.totalPanels}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-background">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-500/10 flex items-center justify-center">
                          <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-foreground">References</span>
                      </div>
                      <span className="text-lg font-black text-foreground">{analytics.consistencyReferences}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-background">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-yellow-500/10 flex items-center justify-center">
                          <svg className="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                          </svg>
                        </div>
                        <span className="text-sm font-bold text-foreground">Presets</span>
                      </div>
                      <span className="text-lg font-black text-foreground">{analytics.studioPresets}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

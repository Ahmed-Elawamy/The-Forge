"use client";

import { useState, useEffect } from "react";
import { FolderKanban, Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/features/projects/components/ProjectCard";
import { ProjectDialog } from "@/features/projects/components/ProjectDialog";
import { storage } from "@/lib/services/storage";
import { AchievementService } from "@/lib/services/achievements";
import type { Project } from "@/types/shared";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    storage.getProjects().then(data => {
      setProjects(data);
      setIsLoading(false);
    });
  }, []);

  const handleSave = async (project: Project) => {
    const isNew = !projects.some(p => p.id === project.id);
    const updated = isNew ? [...projects, project] : projects.map(p => p.id === project.id ? project : p);
    
    setProjects(updated);
    await storage.saveProjects(updated);
    
    // Check for achievements (e.g. first completed project)
    if (project.status === "completed") {
      await AchievementService.evaluateAchievements();
    }
  };

  const handleDelete = async (id: string) => {
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    await storage.saveProjects(updated);
  };

  const openNew = () => {
    setEditingProject(null);
    setIsDialogOpen(true);
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    setIsDialogOpen(true);
  };

  return (
    <AppShell 
      title="المشاريع" 
      subtitle="تتبع تقدم مشاريعك والتقنيات المستخدمة فيها." 
      showRightPanel={false}
      headerAction={
        <Button onClick={openNew} size="sm">
          <Plus className="mr-2 h-4 w-4" /> مشروع جديد
        </Button>
      }
    >
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <div key={i} className="h-48 animate-pulse rounded-xl bg-surface-hover" />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border border-dashed py-24 text-center">
          <FolderKanban className="mb-4 h-12 w-12 text-ink-tertiary" />
          <h3 className="text-lg font-semibold text-ink-primary">لا توجد مشاريع بعد</h3>
          <p className="mb-4 text-sm text-ink-secondary">أضف مشروعك الأول لتتبع تقدمك.</p>
          <Button onClick={openNew}>إضافة مشروع</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map(project => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <ProjectDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen}
        project={editingProject}
        onSave={handleSave}
      />
    </AppShell>
  );
}

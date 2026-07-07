"use client";

import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Save } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { storage } from "@/lib/services/storage";
import type { Settings, StudyGoal } from "@/types/shared";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    dailyReminderEnabled: true,
    theme: "dark",
    locale: "ar",
  });
  
  const [goals, setGoals] = useState<StudyGoal>({
    id: "daily",
    targetStudyHours: 3,
    targetLessons: 1,
    targetProblems: 2,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([storage.getSettings(), storage.getGoals()]).then(
      ([storedSettings, storedGoals]) => {
        if (!cancelled) {
          setSettings(storedSettings);
          setGoals(storedGoals);
          setIsLoading(false);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await Promise.all([
      storage.saveSettings(settings),
      storage.saveGoals(goals)
    ]);
    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <AppShell title="الإعدادات" subtitle="تخصيص أهدافك وإعدادات التطبيق" showRightPanel={false}>
        <div className="flex h-40 items-center justify-center text-ink-tertiary">جاري التحميل...</div>
      </AppShell>
    );
  }

  return (
    <AppShell title="الإعدادات" subtitle="تخصيص أهدافك وإعدادات التطبيق" showRightPanel={false}>
      <form onSubmit={handleSave} className="flex flex-col gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5 text-brand" />
              الأهداف اليومية
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-ink-primary">ساعات الدراسة المستهدفة</label>
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  value={goals.targetStudyHours}
                  onChange={(e) => setGoals({ ...goals, targetStudyHours: Number(e.target.value) })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-ink-primary">الدروس المستهدفة</label>
                <Input
                  type="number"
                  min="0"
                  value={goals.targetLessons}
                  onChange={(e) => setGoals({ ...goals, targetLessons: Number(e.target.value) })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-ink-primary">المسائل المستهدفة</label>
                <Input
                  type="number"
                  min="0"
                  value={goals.targetProblems}
                  onChange={(e) => setGoals({ ...goals, targetProblems: Number(e.target.value) })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>إعدادات التطبيق</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-ink-primary">المظهر (Theme)</label>
                <select
                  value={settings.theme}
                  onChange={(e) => setSettings({ ...settings, theme: e.target.value as "dark" })}
                  className="flex h-10 w-full rounded-md border border-border-subtle bg-surface-raised px-3 py-2 text-sm ring-offset-canvas placeholder:text-ink-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="dark">داكن (Dark)</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-ink-primary">اللغة</label>
                <select
                  value={settings.locale}
                  onChange={(e) => setSettings({ ...settings, locale: e.target.value as "ar" })}
                  className="flex h-10 w-full rounded-md border border-border-subtle bg-surface-raised px-3 py-2 text-sm ring-offset-canvas placeholder:text-ink-tertiary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="ar">العربية</option>
                  <option value="en" disabled>English (قريباً)</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="dailyReminder"
                checked={settings.dailyReminderEnabled}
                onChange={(e) => setSettings({ ...settings, dailyReminderEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-border-subtle bg-surface-raised text-brand focus:ring-brand"
              />
              <label htmlFor="dailyReminder" className="text-sm font-medium text-ink-primary">
                تفعيل التنبيهات اليومية
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving} className="gap-2">
            <Save className="h-4 w-4" />
            {isSaving ? "جاري الحفظ..." : "حفظ الإعدادات"}
          </Button>
        </div>
      </form>
    </AppShell>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { Settings as SettingsIcon, Save, Download, Upload, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { storage } from "@/lib/services/storage";
import { BackupService } from "@/lib/services/backup";
import type { Settings, StudyGoal } from "@/types/shared";

// ─── Feedback banner ──────────────────────────────────────────────────────────

type FeedbackKind = "success" | "error" | "warning";

interface FeedbackBanner {
  kind: FeedbackKind;
  message: string;
}

// ─── Confirm dialog ───────────────────────────────────────────────────────────

function ResetConfirmDialog({
  onConfirm,
  onCancel,
}: {
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 backdrop-blur-sm">
      <div className="mx-4 flex max-w-md flex-col gap-5 rounded-xl border border-danger/40 bg-surface-raised p-6 shadow-panel">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-danger/10">
            <AlertTriangle className="h-5 w-5 text-danger" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-ink-primary">
              إعادة تعيين جميع البيانات
            </h2>
            <p className="text-xs text-ink-tertiary">هذا الإجراء لا يمكن التراجع عنه</p>
          </div>
        </div>
        <p className="text-sm text-ink-secondary leading-relaxed">
          سيتم حذف جميع البيانات المحفوظة بشكل دائم، بما في ذلك:
        </p>
        <ul className="flex flex-col gap-1 text-sm text-ink-secondary">
          {[
            "جلسات الدراسة وسجل الوقت",
            "تقدم الخطة والـ Roadmap",
            "الملاحظات المرتبطة بالدروس",
            "المشاريع والمسائل والإنجازات",
            "الأهداف اليومية والإعدادات",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-sm font-medium text-danger">
          يُنصح بتصدير نسخة احتياطية أولاً قبل المتابعة.
        </p>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onCancel}>
            إلغاء
          </Button>
          <Button
            variant="destructive"
            className="flex-1"
            onClick={onConfirm}
          >
            نعم، احذف كل شيء
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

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
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Auto-dismiss feedback after 5 s
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await Promise.all([storage.saveSettings(settings), storage.saveGoals(goals)]);
    setIsSaving(false);
    setFeedback({ kind: "success", message: "تم حفظ الإعدادات بنجاح." });
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await BackupService.exportData();
      setFeedback({ kind: "success", message: "تم تصدير النسخة الاحتياطية بنجاح." });
    } catch {
      setFeedback({ kind: "error", message: "فشل التصدير. حاول مرة أخرى." });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so the same file can be re-selected if needed
    e.target.value = "";

    setIsImporting(true);
    try {
      const text = await file.text();
      const result = await BackupService.importData(text);

      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
      } else if (result.warnings.length > 0) {
        setFeedback({
          kind: "warning",
          message: `تم الاستيراد مع تحذيرات: ${result.warnings.join(" | ")}`,
        });
      } else {
        setFeedback({
          kind: "success",
          message: "تم استيراد البيانات بنجاح. ستظهر التغييرات عند تحديث الصفحة.",
        });
      }
    } catch {
      setFeedback({ kind: "error", message: "حدث خطأ غير متوقع أثناء الاستيراد." });
    } finally {
      setIsImporting(false);
    }
  };

  const handleResetConfirm = async () => {
    setShowResetDialog(false);
    await BackupService.resetData();
    // Reload so every component picks up the cleared state
    window.location.reload();
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <AppShell title="الإعدادات" subtitle="تخصيص أهدافك وإعدادات التطبيق" showRightPanel={false}>
        <div className="flex h-40 items-center justify-center text-ink-tertiary">
          جاري التحميل...
        </div>
      </AppShell>
    );
  }

  const feedbackColors: Record<FeedbackKind, string> = {
    success: "border-success/40 bg-success/10 text-success",
    error: "border-danger/40 bg-danger/10 text-danger",
    warning: "border-warning/40 bg-warning/10 text-warning",
  };

  const feedbackIcons: Record<FeedbackKind, React.ReactNode> = {
    success: <CheckCircle2 className="h-4 w-4 shrink-0" />,
    error: <AlertTriangle className="h-4 w-4 shrink-0" />,
    warning: <AlertTriangle className="h-4 w-4 shrink-0" />,
  };

  return (
    <AppShell title="الإعدادات" subtitle="تخصيص أهدافك وإعدادات التطبيق" showRightPanel={false}>
      {showResetDialog && (
        <ResetConfirmDialog
          onConfirm={handleResetConfirm}
          onCancel={() => setShowResetDialog(false)}
        />
      )}

      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="flex flex-col gap-6 max-w-2xl">
        {/* Feedback banner */}
        {feedback && (
          <div
            className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${feedbackColors[feedback.kind]}`}
          >
            {feedbackIcons[feedback.kind]}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* ── Daily Goals ── */}
        <form onSubmit={handleSave} className="flex flex-col gap-6">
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
                  <label className="text-sm font-medium text-ink-primary">
                    ساعات الدراسة المستهدفة
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.5"
                    value={goals.targetStudyHours}
                    onChange={(e) =>
                      setGoals({ ...goals, targetStudyHours: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-ink-primary">
                    الدروس المستهدفة
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={goals.targetLessons}
                    onChange={(e) =>
                      setGoals({ ...goals, targetLessons: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-ink-primary">
                    المسائل المستهدفة
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={goals.targetProblems}
                    onChange={(e) =>
                      setGoals({ ...goals, targetProblems: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ── App Settings ── */}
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
                    onChange={(e) =>
                      setSettings({ ...settings, theme: e.target.value as "dark" })
                    }
                    className="flex h-10 w-full rounded-md border border-border-subtle bg-surface-raised px-3 py-2 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <option value="dark">داكن (Dark)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-ink-primary">اللغة</label>
                  <select
                    value={settings.locale}
                    onChange={(e) =>
                      setSettings({ ...settings, locale: e.target.value as "ar" })
                    }
                    className="flex h-10 w-full rounded-md border border-border-subtle bg-surface-raised px-3 py-2 text-sm text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <option value="ar">العربية</option>
                    <option value="en" disabled>
                      English (قريباً)
                    </option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  id="dailyReminder"
                  checked={settings.dailyReminderEnabled}
                  onChange={(e) =>
                    setSettings({ ...settings, dailyReminderEnabled: e.target.checked })
                  }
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

        {/* ── Data Management ── */}
        <Card>
          <CardHeader>
            <CardTitle>إدارة البيانات</CardTitle>
            <CardDescription>
              صدِّر نسخة احتياطية من جميع بياناتك أو استعد بيانات سابقة.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* Export / Import row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium text-ink-primary">تصدير البيانات</p>
                <p className="text-xs text-ink-tertiary">
                  تنزيل ملف JSON يحتوي على جميع جلساتك وتقدمك وملاحظاتك.
                </p>
                <Button
                  variant="secondary"
                  className="mt-2 gap-2 w-full sm:w-auto"
                  onClick={handleExport}
                  disabled={isExporting}
                >
                  <Download className="h-4 w-4" />
                  {isExporting ? "جاري التصدير..." : "تصدير نسخة احتياطية"}
                </Button>
              </div>
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium text-ink-primary">استيراد البيانات</p>
                <p className="text-xs text-ink-tertiary">
                  استعادة بيانات من ملف نسخ احتياطي سبق تصديره.
                </p>
                <Button
                  variant="secondary"
                  className="mt-2 gap-2 w-full sm:w-auto"
                  onClick={handleImportClick}
                  disabled={isImporting}
                >
                  <Upload className="h-4 w-4" />
                  {isImporting ? "جاري الاستيراد..." : "استيراد نسخة احتياطية"}
                </Button>
              </div>
            </div>

            {/* Separator */}
            <div className="border-t border-border-subtle" />

            {/* Reset row */}
            <div className="flex flex-col gap-1.5">
              <p className="text-sm font-medium text-danger">منطقة الخطر</p>
              <p className="text-xs text-ink-tertiary">
                حذف جميع البيانات المحفوظة بشكل دائم ولا يمكن التراجع عنه.
              </p>
              <Button
                variant="destructive"
                className="mt-2 gap-2 w-full sm:w-auto"
                onClick={() => setShowResetDialog(true)}
              >
                <Trash2 className="h-4 w-4" />
                إعادة تعيين جميع البيانات
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Trophy, Lock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { storage } from "@/lib/services/storage";
import { ACHIEVEMENTS } from "@/lib/services/achievements";
import type { Achievement } from "@/types/shared";

export default function AchievementsPage() {
  const [unlocked, setUnlocked] = useState<Achievement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    storage.getAchievements().then(data => {
      setUnlocked(data);
      setIsLoading(false);
    });
  }, []);

  const unlockedIds = new Set(unlocked.map(a => a.id));
  const progress = Math.round((unlocked.length / ACHIEVEMENTS.length) * 100) || 0;

  return (
    <AppShell 
      title="الإنجازات" 
      subtitle="تتبع إنجازاتك واحتفل بتقدمك المستمر." 
      showRightPanel={false}
    >
      <div className="mb-8 rounded-xl border border-border bg-surface-raised p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-ink-primary">معدل الإنجاز العام</h2>
          <span className="text-lg font-bold text-brand tabular-mono">{progress}%</span>
        </div>
        <Progress value={progress} className="h-3 bg-surface-hover [&>div]:bg-brand" />
        <p className="mt-2 text-sm text-ink-tertiary">
          فتحت {unlocked.length} من أصل {ACHIEVEMENTS.length} إنجازات
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          [1,2,3,4,5].map(i => <div key={i} className="h-32 animate-pulse rounded-xl bg-surface-hover" />)
        ) : (
          ACHIEVEMENTS.map(def => {
            const isUnlocked = unlockedIds.has(def.id);
            const achievementData = unlocked.find(a => a.id === def.id);

            return (
              <Card key={def.id} className={isUnlocked ? "border-brand/30 bg-brand/5" : "opacity-60 grayscale"}>
                <CardContent className="flex flex-col items-center justify-center p-6 text-center">
                  <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full ${isUnlocked ? "bg-brand text-white shadow-lg shadow-brand/20" : "bg-surface-hover text-ink-tertiary"}`}>
                    {isUnlocked ? <Trophy className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                  </div>
                  <h3 className={`font-semibold ${isUnlocked ? "text-ink-primary" : "text-ink-secondary"}`}>
                    {def.title}
                  </h3>
                  {isUnlocked && achievementData?.unlockedAt && (
                    <p className="mt-1 text-[11px] text-brand">
                      اكتمل في {new Date(achievementData.unlockedAt).toLocaleDateString("ar-EG")}
                    </p>
                  )}
                  {!isUnlocked && (
                    <p className="mt-1 text-[11px] text-ink-tertiary">مغلق</p>
                  )}
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </AppShell>
  );
}

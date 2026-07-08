"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { storage } from "@/lib/services/storage";
import type { MockInterview, InterviewPrepData } from "@/types/shared";

export default function InterviewPrepPage() {
  const [interviews, setInterviews] = useState<MockInterview[]>([]);
  const [prepData, setPrepData] = useState<InterviewPrepData>({ weakAreas: "", companyNotes: "" });
  const [isLoading, setIsLoading] = useState(true);
  
  // For new interview
  const [newTitle, setNewTitle] = useState("");
  const [newScore, setNewScore] = useState("");

  useEffect(() => {
    Promise.all([
      storage.getMockInterviews(),
      storage.getInterviewPrep()
    ]).then(([m, p]) => {
      setInterviews(m);
      setPrepData(p);
      setIsLoading(false);
    });
  }, []);

  const savePrepData = async (data: InterviewPrepData) => {
    setPrepData(data);
    await storage.saveInterviewPrep(data);
  };

  const addInterview = async () => {
    if (!newTitle.trim()) return;
    const score = parseInt(newScore, 10);
    const newInterview: MockInterview = {
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      score: isNaN(score) ? undefined : score,
      completedAt: new Date().toISOString(),
    };
    const updated = [newInterview, ...interviews];
    setInterviews(updated);
    await storage.saveMockInterviews(updated);
    setNewTitle("");
    setNewScore("");
  };

  const deleteInterview = async (id: string) => {
    const updated = interviews.filter(i => i.id !== id);
    setInterviews(updated);
    await storage.saveMockInterviews(updated);
  };

  return (
    <AppShell 
      title="تحضير المقابلات" 
      subtitle="تتبع المقابلات التجريبية، نقاط الضعف، وملاحظات الشركات." 
      showRightPanel={false}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Mock Interviews Column */}
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>المقابلات التجريبية</CardTitle></CardHeader>
            <CardContent>
              <div className="mb-4 flex gap-2">
                <Input 
                  placeholder="اسم المقابلة (مثال: System Design)" 
                  value={newTitle} 
                  onChange={e => setNewTitle(e.target.value)} 
                />
                <Input 
                  type="number" 
                  placeholder="التقييم %" 
                  className="w-24"
                  value={newScore} 
                  onChange={e => setNewScore(e.target.value)} 
                />
                <Button onClick={addInterview} size="icon"><Plus className="h-4 w-4" /></Button>
              </div>

              {isLoading ? (
                <div className="flex flex-col gap-2">
                  <div className="h-14 animate-pulse rounded-lg bg-surface-hover" />
                  <div className="h-14 animate-pulse rounded-lg bg-surface-hover" />
                </div>
              ) : interviews.length === 0 ? (
                <p className="text-center text-sm text-ink-tertiary py-4">لا توجد مقابلات مسجلة.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {interviews.map(interview => (
                    <div key={interview.id} className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface-raised/50 px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-ink-primary">{interview.title}</p>
                        {interview.completedAt && (
                          <p className="text-[10px] text-ink-tertiary">{new Date(interview.completedAt).toLocaleDateString("ar-EG")}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {interview.score !== undefined && (
                          <span className={`text-sm font-semibold tabular-mono ${interview.score >= 80 ? "text-success" : interview.score >= 50 ? "text-warning" : "text-danger"}`}>
                            {interview.score}%
                          </span>
                        )}
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-danger hover:bg-danger/10 hover:text-danger" onClick={() => deleteInterview(interview.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Notes Column */}
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader><CardTitle>نقاط الضعف (Weak Areas)</CardTitle></CardHeader>
            <CardContent>
              <Textarea 
                placeholder="اكتب هنا نقاط الضعف التي تحتاج إلى تحسين (مثال: Dynamic Programming, System Design)..." 
                value={prepData.weakAreas}
                onChange={e => savePrepData({ ...prepData, weakAreas: e.target.value })}
                className="min-h-[150px] resize-none"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>ملاحظات الشركات</CardTitle></CardHeader>
            <CardContent>
              <Textarea 
                placeholder="ملاحظات حول شركات محددة أو متطلباتها..." 
                value={prepData.companyNotes}
                onChange={e => savePrepData({ ...prepData, companyNotes: e.target.value })}
                className="min-h-[150px] resize-none"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

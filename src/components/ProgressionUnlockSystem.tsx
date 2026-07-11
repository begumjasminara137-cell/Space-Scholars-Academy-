import React, { useState } from "react";
import { 
  Lock, 
  Unlock, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Calendar, 
  HelpCircle, 
  Award, 
  BookOpen, 
  Clock, 
  Zap, 
  Settings, 
  Plus, 
  Trash2, 
  Save, 
  Sparkles,
  Users,
  Check
} from "lucide-react";
import { Course } from "../data";

// ============================================================================
// TYPES & INTERFACES FOR PROGRESSION UNLOCK SYSTEM
// ============================================================================

export type UnlockRuleType =
  | "prev_course_completed"
  | "prev_grade_completed"
  | "min_quiz_score"
  | "min_xp"
  | "mission_completion"
  | "project_submission"
  | "commander_exam_passed"
  | "release_date"
  | "teacher_approval"
  | "founder_approval"
  | "custom_rule";

export interface UnlockRule {
  id: string;
  type: UnlockRuleType;
  requiredValue?: string | number;
  description: string;
}

export interface UnlockEvaluation {
  isUnlocked: boolean;
  reason: string;
  requirementsRemaining: string[];
  completionPercentage: number;
  estimatedTime: string;
  requiredXP: number;
  requiredAssessments: string[];
  evaluatedRules: { rule: UnlockRule; passed: boolean; progress: number }[];
}

// ============================================================================
// EVALUATION ENGINE
// ============================================================================

export function evaluateUnlockState(
  targetId: string,
  targetType: "grade" | "course" | "chapter" | "lesson" | "mission" | "assessment",
  currentUser: any,
  cmsConfig: any,
  gradesList: any[] = []
): UnlockEvaluation {
  // Admin role overrides all locks
  const isSuperUser = currentUser?.role === "admin" || currentUser?.role === "teacher";

  // Initialize defaults
  const completedQuizzes = currentUser?.completedQuizzes || [];
  const completedMissions = currentUser?.completedMissions || [];
  const completedLessons = currentUser?.completedLessons || [];
  const userXP = currentUser?.points || 0;
  const teacherApprovals = currentUser?.teacherApprovals || [];
  const founderApprovals = currentUser?.founderApprovals || [];
  const submittedProjects = currentUser?.submittedProjects || [];

  // Default times based on type
  let estimatedTime = "15 Mins";
  if (targetType === "course") estimatedTime = "3 Hours";
  if (targetType === "grade") estimatedTime = "365 Days";
  if (targetType === "chapter") estimatedTime = "45 Mins";
  if (targetType === "assessment") estimatedTime = "30 Mins";

  // Fetch from global config unlock rules if they exist
  const globalRulesMap = cmsConfig?.unlockRules || {};
  let rulesList: UnlockRule[] = globalRulesMap[targetId] || [];

  // If no configured rules exist, apply the default progression system
  if (rulesList.length === 0) {
    if (targetType === "course" && cmsConfig?.courses) {
      const idx = cmsConfig.courses.findIndex((c: any) => c.id === targetId);
      if (idx > 0) {
        const prevCourse = cmsConfig.courses[idx - 1];
        rulesList = [
          {
            id: `default-course-${targetId}`,
            type: "prev_course_completed",
            requiredValue: prevCourse.id,
            description: `Complete previous manual: '${prevCourse.title}'`
          }
        ];
      }
    } else if (targetType === "grade" && gradesList.length > 0) {
      const idx = gradesList.findIndex((g: any) => g.id === targetId);
      if (idx > 0) {
        const prevGrade = gradesList[idx - 1];
        rulesList = [
          {
            id: `default-grade-${targetId}`,
            type: "prev_grade_completed",
            requiredValue: prevGrade.id,
            description: `Clear previous Astronomy Grade: '${prevGrade.name}' (Requires at least 1 mission cleared)`
          }
        ];
      }
    } else if (targetType === "lesson" || targetType === "chapter") {
      // Find course or lessons that contain this lesson index
      // Default: require previous lesson complete in user state
      // (usually handled by index checks, but represented here elegantly)
    }
  }

  // If there are still no rules, it's unlocked by default
  if (rulesList.length === 0) {
    return {
      isUnlocked: true,
      reason: "Unlocked by academy curriculum alignment.",
      requirementsRemaining: [],
      completionPercentage: 100,
      estimatedTime,
      requiredXP: 0,
      requiredAssessments: [],
      evaluatedRules: []
    };
  }

  const evaluatedRules = rulesList.map((rule) => {
    let passed = false;
    let progress = 0;

    switch (rule.type) {
      case "prev_course_completed": {
        // Find previous course's quiz ID
        const prevCourseId = rule.requiredValue as string;
        const prevCourse = cmsConfig?.courses?.find((c: any) => c.id === prevCourseId);
        const quizId = prevCourse?.quiz?.id || `q-${prevCourseId}`;
        passed = completedQuizzes.includes(quizId);
        progress = passed ? 100 : 0;
        break;
      }

      case "prev_grade_completed": {
        const prevGradeId = rule.requiredValue as string;
        const clearedMissionsCount = completedMissions.filter((mId: string) => mId.startsWith(prevGradeId)).length;
        // Require at least 1 mission passed as baseline
        passed = clearedMissionsCount >= 1;
        progress = passed ? 100 : Math.min(100, Math.round((clearedMissionsCount / 1) * 100));
        break;
      }

      case "min_quiz_score": {
        const quizId = rule.requiredValue as string;
        passed = completedQuizzes.includes(quizId);
        progress = passed ? 100 : 0;
        break;
      }

      case "min_xp": {
        const reqXP = Number(rule.requiredValue || 0);
        passed = userXP >= reqXP;
        progress = reqXP > 0 ? Math.min(100, Math.round((userXP / reqXP) * 100)) : 100;
        break;
      }

      case "mission_completion": {
        const missionId = rule.requiredValue as string;
        passed = completedMissions.includes(missionId);
        progress = passed ? 100 : 0;
        break;
      }

      case "project_submission": {
        passed = submittedProjects.length > 0;
        progress = passed ? 100 : 0;
        break;
      }

      case "commander_exam_passed": {
        passed = completedQuizzes.includes("q-commander-exam") || currentUser?.commanderExamPassed;
        progress = passed ? 100 : 0;
        break;
      }

      case "release_date": {
        const relDate = new Date(rule.requiredValue as string);
        passed = new Date() >= relDate;
        progress = passed ? 100 : 0;
        break;
      }

      case "teacher_approval": {
        passed = teacherApprovals.includes(targetId);
        progress = passed ? 100 : 0;
        break;
      }

      case "founder_approval": {
        passed = founderApprovals.includes(targetId);
        progress = passed ? 100 : 0;
        break;
      }

      case "custom_rule": {
        // Custom rules default to false unless bypassed/approved or overridden
        passed = false;
        progress = 0;
        break;
      }

      default:
        passed = true;
        progress = 100;
    }

    // Force pass for superusers
    if (isSuperUser) {
      passed = true;
      progress = 100;
    }

    return { rule, passed, progress };
  });

  const allPassed = evaluatedRules.every((r) => r.passed);
  const avgProgress = evaluatedRules.length > 0
    ? Math.round(evaluatedRules.reduce((sum, r) => sum + r.progress, 0) / evaluatedRules.length)
    : 100;

  const requirementsRemaining = evaluatedRules
    .filter((r) => !r.passed)
    .map((r) => r.rule.description);

  // Extract required XP from the list of rules
  const xpRule = rulesList.find((r) => r.type === "min_xp");
  const requiredXP = xpRule ? Number(xpRule.requiredValue || 0) : 0;

  // Extract required quizzes/assessments
  const requiredAssessments = rulesList
    .filter((r) => r.type === "min_quiz_score" || r.type === "prev_course_completed")
    .map((r) => r.description);

  return {
    isUnlocked: allPassed || isSuperUser,
    reason: allPassed ? "All criteria satisfied." : `Locked by Space Command safety protocols.`,
    requirementsRemaining,
    completionPercentage: avgProgress,
    estimatedTime,
    requiredXP,
    requiredAssessments,
    evaluatedRules
  };
}

// ============================================================================
// STUDENT LOCKED OVERLAY COMPONENT
// ============================================================================

interface LockedItemOverlayProps {
  targetId: string;
  targetType: "grade" | "course" | "chapter" | "lesson" | "mission" | "assessment";
  currentUser: any;
  cmsConfig: any;
  gradesList?: any[];
  title?: string;
  onBypass?: () => void;
}

export function LockedItemOverlay({
  targetId,
  targetType,
  currentUser,
  cmsConfig,
  gradesList = [],
  title = "Curriculum Module",
  onBypass
}: LockedItemOverlayProps) {
  const evalResult = evaluateUnlockState(targetId, targetType, currentUser, cmsConfig, gradesList);

  if (evalResult.isUnlocked) {
    return null;
  }

  return (
    <div id={`lock-card-${targetId}`} className="bg-zinc-950/90 border border-red-500/35 rounded-2xl p-6 relative overflow-hidden space-y-6 max-w-xl mx-auto shadow-[0_0_25px_rgba(239,68,68,0.1)]">
      {/* Decorative cyber backdrop */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 blur-2xl rounded-full"></div>
      
      {/* Locked Badge Icon block */}
      <div className="flex items-center gap-4">
        <div className="p-3 bg-red-950/40 text-red-400 border border-red-500/20 rounded-xl relative">
          <Lock className="w-6 h-6 animate-pulse" />
          <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></div>
        </div>
        <div>
          <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-widest block">
            🔒 SECURED MODULE LOCK
          </span>
          <h4 className="text-md font-extrabold text-white uppercase font-mono tracking-tight">
            {title}
          </h4>
        </div>
      </div>

      {/* Lock Reason & Progress bar */}
      <div className="space-y-3 bg-zinc-900/45 p-4 rounded-xl border border-zinc-850">
        <div className="flex justify-between items-center text-xs font-mono">
          <span className="text-zinc-400 uppercase">Unlock Progress:</span>
          <span className="text-red-400 font-bold">{evalResult.completionPercentage}%</span>
        </div>
        <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
          <div 
            className="bg-gradient-to-r from-red-600 to-red-400 h-full transition-all duration-500"
            style={{ width: `${evalResult.completionPercentage}%` }}
          ></div>
        </div>
        <p className="text-[11px] text-zinc-400 leading-relaxed italic">
          "{evalResult.reason}"
        </p>
      </div>

      {/* Requirements details list */}
      <div className="space-y-2 text-left">
        <span className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-wider block">
          Remaining Security Clearance Requirements:
        </span>
        <div className="space-y-1.5">
          {evalResult.evaluatedRules.map((evalRule, index) => (
            <div 
              key={index} 
              className={`flex items-center justify-between p-2 rounded-lg text-xs font-mono border ${
                evalRule.passed 
                  ? "bg-green-950/20 border-green-500/20 text-green-400" 
                  : "bg-zinc-900/25 border-zinc-850 text-zinc-300"
              }`}
            >
              <div className="flex items-center gap-2">
                {evalRule.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                )}
                <span className="text-[11px]">{evalRule.rule.description}</span>
              </div>
              <span className="text-[9px] bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
                {evalRule.passed ? "APPROVED" : "PENDING"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Extra metadata blocks */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-zinc-900/25 border border-zinc-850 p-2.5 rounded-xl">
          <Clock className="w-3.5 h-3.5 text-zinc-400 mx-auto mb-1" />
          <span className="text-[9px] text-zinc-500 block uppercase font-mono">EST TIME</span>
          <span className="text-xs font-bold text-white font-mono">{evalResult.estimatedTime}</span>
        </div>
        <div className="bg-zinc-900/25 border border-zinc-850 p-2.5 rounded-xl">
          <Zap className="w-3.5 h-3.5 text-amber-400 mx-auto mb-1" />
          <span className="text-[9px] text-zinc-500 block uppercase font-mono">REQ XP</span>
          <span className="text-xs font-bold text-white font-mono">{evalResult.requiredXP || "None"}</span>
        </div>
        <div className="bg-zinc-900/25 border border-zinc-850 p-2.5 rounded-xl">
          <Award className="w-3.5 h-3.5 text-cyan-400 mx-auto mb-1" />
          <span className="text-[9px] text-zinc-500 block uppercase font-mono">ASSESSMENTS</span>
          <span className="text-xs font-bold text-white font-mono">
            {evalResult.requiredAssessments.length || "0"}
          </span>
        </div>
      </div>

      {/* Special actions for bypass or diagnostic overrides */}
      {(currentUser?.role === "admin" || currentUser?.role === "teacher") && (
        <div className="pt-3 border-t border-zinc-900 flex justify-between items-center gap-2">
          <span className="text-[9px] font-mono text-purple-400 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> BYPASS PRIVILEGES GRANTED
          </span>
          <button
            onClick={onBypass}
            className="cursor-pointer bg-purple-900/40 hover:bg-purple-900 text-purple-300 hover:text-white font-mono text-[9px] font-bold uppercase px-2.5 py-1 rounded border border-purple-500/20 transition-all"
          >
            Instant Force-Unlock
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// FOUNDER RULES CONFIGURATOR COMPONENT
// ============================================================================

interface UnlockRulesConfiguratorProps {
  cmsConfig: any;
  setCmsConfig: (updated: any) => void;
  triggerAutoSave: (updated: any) => void;
  gradesList?: any[];
  showToast?: (msg: string, type: "success" | "error" | "info") => void;
}

export function UnlockRulesConfigurator({
  cmsConfig,
  setCmsConfig,
  triggerAutoSave,
  gradesList = [],
  showToast = () => {}
}: UnlockRulesConfiguratorProps) {
  const [selectedType, setSelectedType] = useState<"grade" | "course" | "chapter" | "lesson" | "mission" | "assessment">("course");
  const [selectedItemId, setSelectedItemId] = useState<string>("");

  // New rule builder form state
  const [ruleType, setRuleType] = useState<UnlockRuleType>("prev_course_completed");
  const [requiredValue, setRequiredValue] = useState<string>("");
  const [ruleDescription, setRuleDescription] = useState<string>("");

  // Active configurations in config
  const unlockRulesMap = cmsConfig?.unlockRules || {};

  // Build items array depending on selection
  let itemsList: { id: string; name: string }[] = [];
  if (selectedType === "course" && cmsConfig?.courses) {
    itemsList = cmsConfig.courses.map((c: any) => ({ id: c.id, name: `📚 [Course] ${c.title}` }));
  } else if (selectedType === "grade") {
    const grades = gradesList.length > 0 ? gradesList : cmsConfig?.astronomyGrades || [];
    itemsList = grades.map((g: any) => ({ id: g.id, name: `🌌 [Grade] ${g.name}` }));
  } else if (selectedType === "chapter" || selectedType === "lesson") {
    // Collect all chapters across courses
    if (cmsConfig?.courses) {
      cmsConfig.courses.forEach((c: any) => {
        c.lessons?.forEach((l: any, idx: number) => {
          itemsList.push({ id: l.id, name: `📖 [${c.title}] Chap ${idx + 1}: ${l.title}` });
        });
      });
    }
  } else if (selectedType === "mission") {
    // Dynamically allow configuring rules for specific mission steps
    for (let i = 1; i <= 10; i++) {
      itemsList.push({ id: `mission-${i}`, name: `🚀 Mission Command Orbit ${i}` });
    }
  } else if (selectedType === "assessment") {
    if (cmsConfig?.courses) {
      cmsConfig.courses.forEach((c: any) => {
        if (c.quiz) {
          itemsList.push({ id: c.quiz.id, name: `✍️ [Exam] ${c.title} Assessment` });
        }
      });
    }
  }

  // Handle first item selection
  React.useEffect(() => {
    if (itemsList.length > 0 && !selectedItemId) {
      setSelectedItemId(itemsList[0].id);
    }
  }, [selectedType, itemsList, selectedItemId]);

  const activeRulesList: UnlockRule[] = unlockRulesMap[selectedItemId] || [];

  const handleAddRule = () => {
    if (!selectedItemId) {
      showToast("🚨 Please select a target syllabus module first.", "error");
      return;
    }
    if (!ruleDescription.trim()) {
      showToast("🚨 Please enter a clear unlock objective description.", "error");
      return;
    }

    const newRule: UnlockRule = {
      id: `rule-${Date.now()}`,
      type: ruleType,
      requiredValue: requiredValue.trim(),
      description: ruleDescription.trim()
    };

    const updatedRules = [...activeRulesList, newRule];
    const updatedMap = {
      ...unlockRulesMap,
      [selectedItemId]: updatedRules
    };

    const updatedConfig = {
      ...cmsConfig,
      unlockRules: updatedMap
    };

    setCmsConfig(updatedConfig);
    triggerAutoSave(updatedConfig);

    // Reset fields
    setRequiredValue("");
    setRuleDescription("");
    showToast("✓ Unlock condition injected successfully!", "success");
  };

  const handleDeleteRule = (ruleId: string) => {
    const updatedRules = activeRulesList.filter((r) => r.id !== ruleId);
    const updatedMap = {
      ...unlockRulesMap,
      [selectedItemId]: updatedRules
    };

    const updatedConfig = {
      ...cmsConfig,
      unlockRules: updatedMap
    };

    setCmsConfig(updatedConfig);
    triggerAutoSave(updatedConfig);
    showToast("✓ Unlock condition deleted.", "info");
  };

  return (
    <div className="space-y-6">
      
      {/* Configurator Header */}
      <div className="bg-zinc-950 border border-zinc-850 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[10px] font-mono text-amber-400 bg-amber-950/40 px-2.5 py-0.5 rounded-full border border-amber-500/20 font-bold uppercase tracking-wider block w-max mb-1">
            🔓 UNLOCK & PROGRESSION CMS
          </span>
          <h4 className="text-xl font-black text-white uppercase font-mono">
            Orchestrate Adaptive Learning Paths
          </h4>
          <p className="text-xs text-zinc-400">
            Configure dynamic criteria, lock sequence dependencies, and requirements for grades, manuals, chapters, and activities.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] bg-green-950 text-green-400 font-mono font-bold px-2.5 py-1 rounded border border-green-500/20 flex items-center gap-1">
            ● SYNCED TO FIRESTORE
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
        
        {/* Left Col: Target Selection and rule builder */}
        <div className="lg:col-span-7 bg-zinc-900/35 border border-zinc-850/60 p-6 rounded-2xl space-y-6">
          <h5 className="font-mono text-sm font-extrabold text-white uppercase tracking-wider border-b border-zinc-900 pb-2">
            1. Select Target & Build Rule
          </h5>

          {/* Type and Item Selectors */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-mono text-zinc-400 block mb-1">MODULE CATEGORY:</label>
              <select
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value as any);
                  setSelectedItemId("");
                }}
                className="w-full bg-zinc-950 border border-zinc-800 text-xs p-2.5 rounded font-mono text-zinc-300"
              >
                <option value="grade">Astronomy Grades</option>
                <option value="course">University Manuals (Courses)</option>
                <option value="chapter">Chapters (Lessons)</option>
                <option value="mission">Mission Commandant Tracks</option>
                <option value="assessment">Exams & Quizzes</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono text-zinc-400 block mb-1">TARGET SYLLABUS ITEM:</label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-xs p-2.5 rounded font-mono text-zinc-300"
              >
                {itemsList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Rule type selector */}
          <div className="space-y-4 pt-4 border-t border-zinc-900/60">
            <h6 className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-widest">
              Inject Unlock Requirement Condition
            </h6>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-400 block mb-1">REQUIREMENT RULE TYPE:</label>
                <select
                  value={ruleType}
                  onChange={(e) => {
                    const type = e.target.value as UnlockRuleType;
                    setRuleType(type);
                    // Provide automatic description templates
                    if (type === "min_xp") {
                      setRuleDescription("Earn at least 500 Stardust XP on the academy leaderboard.");
                      setRequiredValue("500");
                    } else if (type === "prev_course_completed") {
                      setRuleDescription("Complete the preceding astrophysics core manual.");
                    } else if (type === "project_submission") {
                      setRuleDescription("Submit your galactic stellar spectrum research project.");
                    } else if (type === "commander_exam_passed") {
                      setRuleDescription("Pass the Space Command Final Exam with a perfect score.");
                    } else if (type === "teacher_approval") {
                      setRuleDescription("Obtain verified clearance authorization stamp from Course Professor.");
                    } else if (type === "release_date") {
                      setRequiredValue("2026-07-15");
                      setRuleDescription("Course clearance opens on release date.");
                    } else {
                      setRuleDescription("");
                    }
                  }}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs p-2.5 rounded font-mono text-zinc-300"
                >
                  <option value="prev_course_completed">Previous Course Completed</option>
                  <option value="prev_grade_completed">Previous Astronomy Grade Cleared</option>
                  <option value="min_quiz_score">Minimum Quiz/Exam Score Passed</option>
                  <option value="min_xp">Minimum Leaderboard XP Accumulated</option>
                  <option value="mission_completion">Specific Space Mission Completed</option>
                  <option value="project_submission">Verified Project Submission</option>
                  <option value="commander_exam_passed">Commander Examination Clearance</option>
                  <option value="release_date">Scheduled Temporal Release Date</option>
                  <option value="teacher_approval">Manual Teacher Endorsement Stamp</option>
                  <option value="founder_approval">Direct Founder OS Approval Stamp</option>
                  <option value="custom_rule">Any Custom Academy Rule</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-zinc-400 block mb-1">THRESHOLD VALUE / PARAMETER:</label>
                <input
                  type="text"
                  placeholder="e.g. 1000, 2026-12-25, intro-course-id"
                  value={requiredValue}
                  onChange={(e) => setRequiredValue(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs p-2.5 rounded font-mono text-zinc-200"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-zinc-400 block mb-1">CLEARANCE OBJECTIVE EXPLANATION (STUDENT FACING):</label>
              <textarea
                rows={2}
                placeholder="e.g. Must accumulate 1000 XP through orbital labs to unlock this stellar navigation core manual."
                value={ruleDescription}
                onChange={(e) => setRuleDescription(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-xs p-2.5 rounded text-zinc-200 font-sans"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={handleAddRule}
                className="bg-amber-500 hover:bg-amber-600 text-neutral-950 font-mono text-[11px] px-5 py-2.5 rounded font-black uppercase transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 shrink-0" /> Inject Rule to Path
              </button>
            </div>

          </div>

        </div>

        {/* Right Col: Rule list and Student experience preview */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Rules List Card */}
          <div className="bg-zinc-900/35 border border-zinc-850/60 p-6 rounded-2xl space-y-4">
            <h5 className="font-mono text-sm font-extrabold text-white uppercase tracking-wider border-b border-zinc-900 pb-2">
              2. Configured Unlock Clearance List
            </h5>

            {activeRulesList.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-zinc-800 rounded-xl">
                <Unlock className="w-6 h-6 text-emerald-400 mx-auto mb-2 animate-bounce" />
                <span className="text-[11px] font-mono text-zinc-500 block uppercase">No configured lock constraints</span>
                <p className="text-[10px] text-zinc-600 max-w-[200px] mx-auto mt-1">This module is unlocked by default under current progression.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {activeRulesList.map((rule, idx) => (
                  <div key={rule.id} className="flex items-start justify-between bg-zinc-950 p-3 rounded-xl border border-zinc-850/80 gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="bg-amber-950 text-amber-400 border border-amber-500/20 text-[9px] font-mono font-bold uppercase px-1.5 py-0.2 rounded">
                          {rule.type.replace(/_/g, " ")}
                        </span>
                        {rule.requiredValue && (
                          <span className="text-[9px] font-mono text-zinc-500 truncate block">
                            [val: {rule.requiredValue}]
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-sans text-zinc-300 leading-relaxed">
                        {rule.description}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-1.5 hover:bg-red-950 text-red-400 hover:text-red-300 rounded transition shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Student Experience Mock Preview */}
          <div className="bg-zinc-900/35 border border-zinc-850/60 p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
              <h5 className="font-mono text-xs font-extrabold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" /> Student Clearance UI Preview
              </h5>
              <span className="text-[8px] font-mono text-zinc-500 uppercase bg-zinc-950 px-1.5 py-0.2 rounded border border-zinc-850">
                LIVE COMPOSER
              </span>
            </div>

            {/* Render Locked Overlay mockup based on active rules */}
            {selectedItemId ? (
              <div className="scale-95 origin-top transition-all">
                <LockedItemOverlay
                  targetId={selectedItemId}
                  targetType={selectedType}
                  currentUser={{
                    points: 120, // Low test points
                    completedQuizzes: [],
                    completedMissions: [],
                    role: "student" // student role, so it shows locked
                  }}
                  cmsConfig={cmsConfig}
                  gradesList={gradesList}
                  title={itemsList.find((i) => i.id === selectedItemId)?.name || "Interactive Spectrum Lab"}
                />
              </div>
            ) : (
              <p className="text-[10px] text-zinc-550 font-mono text-center">Select target syllabus module to inspect student clearance preview.</p>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}

import React, { useState, useMemo } from "react";
import {
  ArrowUp,
  ArrowDown,
  MessageSquare,
  Search,
  Filter,
  Plus,
  Rocket,
  Globe,
  Tv,
  Activity,
  Play,
  Award,
  Check,
  Clock,
  User,
  Sparkles,
  X,
  Send,
  Video
} from "lucide-react";
import { COURSES_DATA, SpaceProject } from "../data";

interface ProjectShowcaseProps {
  currentUser: {
    name: string;
    role: "student" | "teacher" | "admin";
    avatar: string;
    points: number;
    completedQuizzes: string[];
  };
  projects: SpaceProject[];
  setProjects: React.Dispatch<React.SetStateAction<SpaceProject[]>>;
  onAwardPoints: (pts: number) => void;
  onLogActivity: (
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system",
    title: string,
    description: string,
    status: "success" | "failure" | "info",
    pointsAwarded?: number
  ) => void;
}

// Preset visual themes for projects so users don't have to provide high-quality URLs manually
const PRESET_IMAGES = [
  {
    name: "Mars Ascent Craft",
    url: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=600&q=80",
    description: "Launch pad and rocket exhaust"
  },
  {
    name: "Deep Space Satellite Array",
    url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
    description: "Satellite orbit above planet"
  },
  {
    name: "Martian Habitation Colony",
    url: "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?auto=format&fit=crop&w=600&q=80",
    description: "Martian red surface with domes"
  },
  {
    name: "Quantum Fusion Propulsion",
    url: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=600&q=80",
    description: "Scientific reactor glow"
  },
  {
    name: "Subsurface Ocean Probe",
    url: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    description: "Underwater hydrothermal vents"
  }
];

const PRESET_VIDEOS = [
  {
    name: "Orbit Insertion Sequence",
    url: "https://www.w3schools.com/html/mov_bbb.mp4",
    description: "Smooth orbital curve rendering"
  },
  {
    name: "Booster Fire Test Loop",
    url: "https://www.w3schools.com/html/movie.mp4",
    description: "Cryogenic exhaust exhaust gas velocity test"
  }
];

export default function ProjectShowcase({
  currentUser,
  projects,
  setProjects,
  onAwardPoints,
  onLogActivity
}: ProjectShowcaseProps) {
  // Search & Filtering state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("all");
  const [selectedPropulsion, setSelectedPropulsion] = useState("all");
  const [sortBy, setSortBy] = useState<"recent" | "likes">("recent");

  // Project submission form state
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingProject, setPendingProject] = useState<any>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newCourseId, setNewCourseId] = useState("");
  const [newPropulsion, setNewPropulsion] = useState("Cryogenic (LH2/LOX)");
  const [newDescription, setNewDescription] = useState("");
  const [newPayload, setNewPayload] = useState("");
  const [newFuel, setNewFuel] = useState(1500);
  const [newStages, setNewStages] = useState(2);
  const [selectedImagePreset, setSelectedImagePreset] = useState(PRESET_IMAGES[0].url);
  const [selectedVideoPreset, setSelectedVideoPreset] = useState("");
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [customVideoUrl, setCustomVideoUrl] = useState("");

  // Video playback modal state
  const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);

  // Comments state per project
  const [expandedCommentsProjectId, setExpandedCommentsProjectId] = useState<string | null>(null);
  const [commentInputText, setCommentInputText] = useState("");

  // Handler: Upvoting a project
  const handleUpvoteProject = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const upvotesList = (p as any).upvotes || (p as any).likes || [];
          const downvotesList = (p as any).downvotes || [];
          
          const alreadyUpvoted = upvotesList.includes(currentUser.name);
          const alreadyDownvoted = downvotesList.includes(currentUser.name);
          
          let updatedUpvotes = [...upvotesList];
          let updatedDownvotes = [...downvotesList];
          
          if (alreadyUpvoted) {
            // Toggle off upvote
            updatedUpvotes = updatedUpvotes.filter((n: string) => n !== currentUser.name);
          } else {
            // Add upvote
            updatedUpvotes.push(currentUser.name);
            // Remove downvote if existed
            if (alreadyDownvoted) {
              updatedDownvotes = updatedDownvotes.filter((n: string) => n !== currentUser.name);
            }
            
            // Reward stardust for positive engagement
            onAwardPoints(5);
            onLogActivity(
              "system",
              "Showcase Upvote Sent",
              `You upvoted '${p.title}' by student cadet ${p.studentName}. Unlocked +5 XP engagement stardust.`,
              "info"
            );
          }
          
          return { ...p, likes: updatedUpvotes, upvotes: updatedUpvotes, downvotes: updatedDownvotes };
        }
        return p;
      })
    );
  };

  // Handler: Downvoting a project
  const handleDownvoteProject = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const upvotesList = (p as any).upvotes || (p as any).likes || [];
          const downvotesList = (p as any).downvotes || [];
          
          const alreadyUpvoted = upvotesList.includes(currentUser.name);
          const alreadyDownvoted = downvotesList.includes(currentUser.name);
          
          let updatedUpvotes = [...upvotesList];
          let updatedDownvotes = [...downvotesList];
          
          if (alreadyDownvoted) {
            // Toggle off downvote
            updatedDownvotes = updatedDownvotes.filter((n: string) => n !== currentUser.name);
          } else {
            // Add downvote
            updatedDownvotes.push(currentUser.name);
            // Remove upvote if existed
            if (alreadyUpvoted) {
              updatedUpvotes = updatedUpvotes.filter((n: string) => n !== currentUser.name);
            }
            
            onLogActivity(
              "system",
              "Showcase Downvote Registered",
              `You downvoted '${p.title}' as part of your peer telemetry evaluation.`,
              "info"
            );
          }
          
          return { ...p, likes: updatedUpvotes, upvotes: updatedUpvotes, downvotes: updatedDownvotes };
        }
        return p;
      })
    );
  };

  // Handler: submitting a new comment
  const handleAddComment = (projectId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInputText.trim()) return;

    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const commentsList = (p as any).comments || [];
          const newComment = {
            id: `cmt-${Date.now()}`,
            username: currentUser.name,
            text: commentInputText.trim(),
            timestamp: new Date().toISOString()
          };
          onAwardPoints(10);
          onLogActivity(
            "forum",
            "Showcase Review Filed",
            `You submitted peer telemetry reviews on '${p.title}'. Unlocked +10 XP academic credit.`,
            "success"
          );
          return { ...p, comments: [...commentsList, newComment] };
        }
        return p;
      })
    );

    setCommentInputText("");
  };

  // Handler: submitting a completed showcase project
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    const finalImageUrl = customImageUrl.trim() || selectedImagePreset;
    const finalVideoUrl = customVideoUrl.trim() || selectedVideoPreset;

    const newProject: SpaceProject & {
      courseId?: string;
      description?: string;
      imageUrl?: string;
      videoUrl?: string;
      likes?: string[];
      comments?: any[];
    } = {
      id: `proj-${Date.now()}`,
      studentName: currentUser.name,
      title: newTitle.trim(),
      type: newCourseId
        ? `${COURSES_DATA.find((c) => c.id === newCourseId)?.title} Project`
        : "General Space Science Blueprint",
      status: "SUBMITTED",
      parameters: {
        fuel: Number(newFuel) || 1200,
        stages: Number(newStages) || 2,
        propulsion: newPropulsion,
        payload: newPayload.trim() || "Multi-band high resolution sensor suite"
      },
      score: 0,
      feedback: "",
      submittedAt: new Date().toISOString().split("T")[0],
      courseId: newCourseId || undefined,
      description: newDescription.trim(),
      imageUrl: finalImageUrl,
      videoUrl: finalVideoUrl,
      likes: [],
      comments: []
    };

    setPendingProject(newProject);
    setShowConfirmModal(true);
  };

  // Handler: Final confirmation of project publication
  const handleConfirmPublish = () => {
    if (!pendingProject) return;

    setProjects((prev) => [pendingProject, ...prev]);

    // Reward points for academic submissions
    onAwardPoints(50);
    onLogActivity(
      "system",
      "Showcase Project Published",
      `Successfully generated blueprint showcase '${pendingProject.title}' and indexed into central academy queue. Unlocked +50 XP.`,
      "success"
    );

    // Reset Form & Close Modals
    setNewTitle("");
    setNewCourseId("");
    setNewPropulsion("Cryogenic (LH2/LOX)");
    setNewDescription("");
    setNewPayload("");
    setNewFuel(1500);
    setNewStages(2);
    setSelectedImagePreset(PRESET_IMAGES[0].url);
    setSelectedVideoPreset("");
    setCustomImageUrl("");
    setCustomVideoUrl("");
    
    setPendingProject(null);
    setShowConfirmModal(false);
    setShowSubmitModal(false);
  };

  // Apply searching and filtering of telemetry data
  const filteredProjects = useMemo(() => {
    let result = projects.map((p) => {
      const upvotes = (p as any).upvotes || (p as any).likes || [];
      const downvotes = (p as any).downvotes || [];
      return {
        ...p,
        likes: upvotes,
        upvotes,
        downvotes,
        comments: (p as any).comments || [],
        description: (p as any).description || "A high-fidelity space engineering blueprint analyzing propulsion, orbital staging, and payload telemetry metrics.",
        imageUrl: (p as any).imageUrl || "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=600&q=80",
        videoUrl: (p as any).videoUrl || "",
        courseId: (p as any).courseId || ""
      };
    });

    // Filter by text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.studentName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.type && p.type.toLowerCase().includes(q))
      );
    }

    // Filter by Course
    if (selectedCourseId !== "all") {
      result = result.filter((p) => p.courseId === selectedCourseId);
    }

    // Filter by propulsion
    if (selectedPropulsion !== "all") {
      result = result.filter((p) => p.parameters.propulsion === selectedPropulsion);
    }

    // Sorting
    if (sortBy === "likes") {
      result.sort((a, b) => {
        const scoreA = a.upvotes.length - a.downvotes.length;
        const scoreB = b.upvotes.length - b.downvotes.length;
        return scoreB - scoreA;
      });
    } else {
      result.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    }

    return result;
  }, [projects, searchQuery, selectedCourseId, selectedPropulsion, sortBy]);

  return (
    <div id="project-showcase-container" className="space-y-8 text-left">
      {/* Banner / Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-800 pb-5">
        <div>
          <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider">
            ★ GLOBAL SCHOLARS SHOWCASE ★
          </span>
          <h2 className="text-2xl font-black text-white uppercase font-heading">
            Astronomy & Space Project Registry
          </h2>
          <p className="text-xs text-zinc-400">
            Publish completed telemetry systems, browse fellow cadet proposals, peer review designs, and test rocket exhaust videos.
          </p>
        </div>

        <button
          onClick={() => setShowSubmitModal(true)}
          className="cursor-pointer bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] text-neutral-950 font-extrabold text-xs px-5 py-3 rounded-xl uppercase tracking-wider flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4 text-neutral-950" /> Publish Showcase Project
        </button>
      </div>

      {/* Control bar: Search and Filter elements */}
      <div className="bg-zinc-900/40 border border-zinc-850/40 p-5 rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Search input */}
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects by title, author, description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-zinc-200 focus:outline-none focus:border-cyan-400 placeholder-zinc-550"
          />
        </div>

        {/* Filter by course */}
        <div className="md:col-span-3 flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-zinc-550 shrink-0" />
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Academic Modules</option>
            {COURSES_DATA.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        {/* Filter by propulsion */}
        <div className="md:col-span-3">
          <select
            value={selectedPropulsion}
            onChange={(e) => setSelectedPropulsion(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Propulsion Types</option>
            <option value="Cryogenic (LH2/LOX)">Cryogenic LH2/LOX</option>
            <option value="Monopropellant Hydrazine">Monopropellant Hydrazine</option>
            <option value="Dry Cold Gas system">Dry Cold Gas system</option>
            <option value="Ion Thruster Cluster">Ion Thruster Cluster</option>
          </select>
        </div>

        {/* Sorting selection */}
        <div className="md:col-span-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-300 focus:outline-none focus:border-cyan-400 font-mono"
          >
            <option value="recent">⏱ Recent Uploads</option>
            <option value="likes">🔥 Highest Rating (Votes)</option>
          </select>
        </div>
      </div>

      {/* Grid of student projects */}
      {filteredProjects.length === 0 ? (
        <div className="p-16 border border-zinc-800 border-dashed rounded-2xl text-center text-zinc-500 font-mono space-y-3 bg-zinc-950/20">
          <Activity className="w-10 h-10 text-zinc-700 mx-auto animate-pulse" />
          <p className="text-sm">No spacecraft telemetry projects found matching current queries.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCourseId("all");
              setSelectedPropulsion("all");
            }}
            className="cursor-pointer bg-zinc-900 text-cyan-400 hover:bg-zinc-850 px-4 py-2 rounded text-xs uppercase"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((p) => {
            const hasLiked = p.likes.includes(currentUser.name);
            const associatedCourse = COURSES_DATA.find((c) => c.id === p.courseId);
            const showComments = expandedCommentsProjectId === p.id;

            return (
              <div
                key={p.id}
                className="bg-zinc-900/20 border border-zinc-800/65 rounded-2xl flex flex-col overflow-hidden relative shadow-lg group hover:border-cyan-500/20 transition-all duration-300"
              >
                {/* Score badge */}
                {p.score > 0 && (
                  <div className="absolute top-3 left-3 bg-green-500 text-neutral-950 font-bold px-2 py-0.5 rounded text-[10px] font-mono z-10 border border-green-300 shadow-[0_0_10px_rgba(34,197,94,0.4)]">
                    GRADE: {p.score}/100 XP
                  </div>
                )}

                {/* Project Image and video button */}
                <div className="h-44 w-full bg-zinc-950 relative overflow-hidden shrink-0">
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/10 to-transparent"></div>

                  {/* Course tag */}
                  <span className="absolute bottom-3 left-3 bg-cyan-950/90 text-cyan-300 border border-cyan-400/30 px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wide">
                    {associatedCourse ? associatedCourse.title : "General Space Study"}
                  </span>

                  {p.videoUrl && (
                    <button
                      onClick={() => setPlayingVideoUrl(p.videoUrl!)}
                      className="cursor-pointer absolute bottom-3 right-3 bg-purple-500 hover:bg-purple-400 text-neutral-950 p-2 rounded-full flex items-center justify-center transition shadow-lg border border-purple-300"
                      title="Play Simulation Video"
                    >
                      <Video className="w-3.5 h-3.5 text-neutral-950 font-black" />
                    </button>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                        <User className="w-3 h-3" /> {p.studentName}
                      </span>
                      <span className="text-[9px] text-zinc-550 font-mono">
                        {p.submittedAt}
                      </span>
                    </div>

                    <h3 className="text-sm font-extrabold text-white uppercase tracking-tight group-hover:text-cyan-400 transition leading-snug">
                      {p.title}
                    </h3>

                    <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3">
                      {p.description}
                    </p>
                  </div>

                  {/* Telemetry specs inside small grid */}
                  <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-850/40 grid grid-cols-2 gap-2 text-[10px] font-mono text-zinc-500">
                    <div>
                      PROPULSION: <span className="text-zinc-300 block font-sans truncate">{p.parameters.propulsion}</span>
                    </div>
                    <div>
                      PAYLOAD SPECS: <span className="text-zinc-300 block font-sans truncate" title={p.parameters.payload}>{p.parameters.payload}</span>
                    </div>
                    <div>
                      FUEL STAGES: <span className="text-zinc-300 block">{p.parameters.stages} Stage</span>
                    </div>
                    <div>
                      FUEL VALUE: <span className="text-zinc-300 block">{p.parameters.fuel} kg</span>
                    </div>
                  </div>

                  {/* Feedback spotlight */}
                  {p.feedback && (
                    <div className="border-l-2 border-cyan-500/50 pl-3 py-1 bg-zinc-900/40 rounded text-[10px] text-zinc-400 font-sans italic">
                      &quot;{p.feedback}&quot;
                    </div>
                  )}

                  {/* Engagement bar with Upvote/Downvote buttons */}
                  <div className="flex items-center justify-between border-t border-zinc-800/60 pt-3 text-xs">
                    <div className="flex items-center gap-1 bg-zinc-950/65 rounded-xl border border-zinc-850/40 p-1">
                      {/* Upvote Button */}
                      <button
                        onClick={() => handleUpvoteProject(p.id)}
                        className={`cursor-pointer flex items-center justify-center p-1.5 rounded-lg transition-all ${
                          p.upvotes.includes(currentUser.name)
                            ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/25"
                            : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                        }`}
                        title="Upvote Project"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>

                      {/* Vote Score Indicator */}
                      <span className={`px-1 font-mono text-xs font-bold min-w-[20px] text-center ${
                        (p.upvotes.length - p.downvotes.length) > 0 ? "text-cyan-400" :
                        (p.upvotes.length - p.downvotes.length) < 0 ? "text-red-400" : "text-zinc-400"
                      }`}>
                        {(p.upvotes.length - p.downvotes.length) > 0 ? `+${p.upvotes.length - p.downvotes.length}` : p.upvotes.length - p.downvotes.length}
                      </span>

                      {/* Downvote Button */}
                      <button
                        onClick={() => handleDownvoteProject(p.id)}
                        className={`cursor-pointer flex items-center justify-center p-1.5 rounded-lg transition-all ${
                          p.downvotes.includes(currentUser.name)
                            ? "bg-red-950/40 text-red-400 border border-red-500/25"
                            : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                        }`}
                        title="Downvote Project"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedCommentsProjectId(expandedCommentsProjectId === p.id ? null : p.id)
                      }
                      className="cursor-pointer flex items-center gap-1.5 font-mono text-[11px] font-bold text-zinc-400 hover:text-white transition"
                    >
                      <MessageSquare className="w-4 h-4" />
                      {p.comments.length} Review{p.comments.length !== 1 && "s"}
                    </button>
                  </div>
                </div>

                {/* Expandable Comments Area */}
                {showComments && (
                  <div className="border-t border-zinc-800/80 bg-zinc-950/95 p-4 space-y-4 max-h-60 overflow-y-auto animate-fade-in">
                    <span className="text-[9px] font-mono uppercase text-zinc-500 block">
                      Peer Telemetry Reviews
                    </span>

                    <div className="space-y-3">
                      {p.comments.length === 0 ? (
                        <p className="text-[10px] text-zinc-600 font-mono italic">
                          No peer evaluations filed yet. Submit your critique below!
                        </p>
                      ) : (
                        p.comments.map((c: any) => (
                          <div key={c.id} className="text-left space-y-1">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-extrabold text-cyan-400 font-mono">
                                {c.username}
                              </span>
                              <span className="text-[9px] text-zinc-600 font-mono">
                                {new Date(c.timestamp).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit"
                                })}
                              </span>
                            </div>
                            <p className="text-xs text-zinc-300 leading-relaxed font-sans bg-zinc-900/50 p-2 rounded-lg border border-zinc-850/40">
                              {c.text}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Submit Comment input */}
                    <form
                      onSubmit={(e) => handleAddComment(p.id, e)}
                      className="flex gap-2 pt-2 border-t border-zinc-900"
                    >
                      <input
                        type="text"
                        placeholder="Write constructive evaluation..."
                        value={commentInputText}
                        onChange={(e) => setCommentInputText(e.target.value)}
                        className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-xs text-zinc-200 focus:outline-none focus:border-cyan-400 placeholder-zinc-600 font-sans"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer bg-cyan-950 text-cyan-400 hover:bg-cyan-900 p-2 rounded-lg border border-cyan-400/20 transition flex items-center justify-center"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: PLAY VIDEO SIMULATION OVERLAY */}
      {playingVideoUrl && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-zinc-950 border border-purple-500/40 rounded-2xl max-w-2xl w-full p-6 text-left space-y-4 shadow-[0_0_50px_rgba(168,85,247,0.3)] relative">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-t-2xl"></div>

            <div className="flex items-center justify-between border-b border-zinc-850 pb-3">
              <div>
                <span className="text-purple-400 font-mono text-[9px] uppercase tracking-wider block">
                  TS VIRTUAL MISSION LAB
                </span>
                <strong className="text-white text-sm uppercase">Active Booster Staging Simulation</strong>
              </div>
              <button
                onClick={() => setPlayingVideoUrl(null)}
                className="cursor-pointer text-zinc-500 hover:text-white text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            {/* Video Player wrapper */}
            <div className="bg-zinc-950 rounded-xl overflow-hidden border border-zinc-900 flex items-center justify-center aspect-video relative">
              <video
                src={playingVideoUrl}
                controls
                autoPlay
                className="w-full h-full max-h-[350px]"
              />
            </div>

            <div className="bg-zinc-900/30 p-3 rounded-xl border border-zinc-850 text-[10px] font-mono text-zinc-500 leading-normal">
              🌐 STREAM SOURCEHANDSHAKE STATUS: <span className="text-green-400">ONLINE</span> • DE-ENCAPSULATED FEED FROM HIGH ALTITUDE TELEMETRY REPEATER.
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PUBLISH NEW SHOWCASE ENTRY */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
          <div className="bg-zinc-950 border border-cyan-800/40 rounded-2xl max-w-lg w-full p-6 text-left space-y-4 shadow-[0_0_50px_rgba(6,182,212,0.2)] relative my-8">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-500 via-purple-500 to-blue-500 rounded-t-2xl"></div>

            <div className="flex items-center justify-between border-b border-cyan-950/40 pb-3">
              <div>
                <span className="text-cyan-400 font-mono text-[9px] uppercase tracking-wider block font-extrabold">
                  SHOWCASE REGISTRY CONSOLE
                </span>
                <strong className="text-white text-sm uppercase">Publish Space Science Project</strong>
              </div>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="cursor-pointer text-zinc-500 hover:text-white text-xs font-mono"
              >
                ✕ Cancel
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-zinc-400 uppercase text-[9px] font-bold">
                    Project Title:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Lunar Ice Sampling Probe"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                  />
                </div>

                {/* Associated Course */}
                <div className="space-y-1">
                  <label className="text-zinc-400 uppercase text-[9px] font-bold">
                    Academic Course Module:
                  </label>
                  <select
                    value={newCourseId}
                    onChange={(e) => setNewCourseId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-300 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                  >
                    <option value="">General Project (No Module)</option>
                    {COURSES_DATA.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-zinc-400 uppercase text-[9px] font-bold">
                  Project Abstract / Description:
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Summarize your celestial findings, design constraints, and aerospace simulations..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Propulsion */}
                <div className="space-y-1">
                  <label className="text-zinc-400 uppercase text-[9px] font-bold">
                    Propulsion Cycle:
                  </label>
                  <select
                    value={newPropulsion}
                    onChange={(e) => setNewPropulsion(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-300 focus:outline-none focus:border-cyan-400"
                  >
                    <option value="Cryogenic (LH2/LOX)">Cryogenic LH2/LOX</option>
                    <option value="Monopropellant Hydrazine">Monopropellant Hydrazine</option>
                    <option value="Dry Cold Gas system">Dry Cold Gas system</option>
                    <option value="Ion Thruster Cluster">Ion Thruster Cluster</option>
                  </select>
                </div>

                {/* Payload specifications */}
                <div className="space-y-1">
                  <label className="text-zinc-400 uppercase text-[9px] font-bold">
                    Payload Spec:
                  </label>
                  <input
                    type="text"
                    placeholder="E.g. Spectrograph mass array"
                    value={newPayload}
                    onChange={(e) => setNewPayload(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400 font-sans text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Fuel value */}
                <div className="space-y-1">
                  <label className="text-zinc-400 uppercase text-[9px] font-bold">
                    Fuel Value (kg):
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newFuel}
                    onChange={(e) => setNewFuel(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Propulsion Stages */}
                <div className="space-y-1">
                  <label className="text-zinc-400 uppercase text-[9px] font-bold">
                    Booster Stages:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={newStages}
                    onChange={(e) => setNewStages(Number(e.target.value))}
                    className="w-full bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-zinc-200 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Graphic Media Settings */}
              <div className="border-t border-zinc-900 pt-3 space-y-3">
                <span className="text-[9px] text-zinc-550 block font-extrabold uppercase">
                  🪐 PROJECT GRAPHICS & SIMULATION MEDIA presets
                </span>

                {/* Preset image select */}
                <div className="space-y-1.5">
                  <label className="text-zinc-400 uppercase text-[9px]">
                    Select Illustration Preset:
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => {
                          setSelectedImagePreset(img.url);
                          setCustomImageUrl("");
                        }}
                        className={`cursor-pointer rounded-lg overflow-hidden border aspect-video relative group transition ${
                          selectedImagePreset === img.url && !customImageUrl
                            ? "border-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.4)]"
                            : "border-zinc-850 hover:border-zinc-700"
                        }`}
                        title={img.name}
                      >
                        <img
                          src={img.url}
                          alt={img.name}
                          className="w-full h-full object-cover opacity-70"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          {selectedImagePreset === img.url && !customImageUrl && (
                            <Check className="w-4 h-4 text-cyan-400" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preset video select */}
                <div className="space-y-1.5">
                  <label className="text-zinc-400 uppercase text-[9px]">
                    Select Simulator Video Loop (Optional):
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {PRESET_VIDEOS.map((vid) => (
                      <button
                        key={vid.url}
                        type="button"
                        onClick={() => {
                          setSelectedVideoPreset(vid.url);
                          setCustomVideoUrl("");
                        }}
                        className={`cursor-pointer bg-zinc-900 border p-2 rounded-xl text-left transition ${
                          selectedVideoPreset === vid.url && !customVideoUrl
                            ? "border-purple-400 text-purple-300 bg-purple-950/20"
                            : "border-zinc-800 text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <div className="flex items-center gap-1 text-[10px] font-bold">
                          <Video className="w-3.5 h-3.5 shrink-0" />
                          {vid.name}
                        </div>
                        <span className="text-[8px] text-zinc-550 block pt-0.5">
                          {vid.description}
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVideoPreset("");
                        setCustomVideoUrl("");
                      }}
                      className={`cursor-pointer border p-2 rounded-xl text-left text-[10px] font-bold transition ${
                        !selectedVideoPreset && !customVideoUrl
                          ? "border-zinc-500 text-zinc-300 bg-zinc-900/50"
                          : "border-zinc-800 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      ✕ No Simulator Video
                    </button>
                  </div>
                </div>

                {/* Custom media URLs */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-zinc-550 text-[9px] uppercase">
                      Custom Image URL (Overrides preset):
                    </label>
                    <input
                      type="text"
                      placeholder="https://example.com/satellite.jpg"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-300 font-sans text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-zinc-550 text-[9px] uppercase">
                      Custom Video URL (.mp4 overrides preset):
                    </label>
                    <input
                      type="text"
                      placeholder="https://example.com/simulation.mp4"
                      value={customVideoUrl}
                      onChange={(e) => setCustomVideoUrl(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 p-2 rounded text-zinc-300 font-sans text-xs"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="cursor-pointer w-full text-center bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] text-neutral-950 font-black py-3 rounded-xl uppercase tracking-wider text-[11px] font-bold"
              >
                Publish and Stream Live Project Setup
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRM PROJECT SUBMISSION */}
      {showConfirmModal && pendingProject && (
        <div id="project-confirm-modal" className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-zinc-950 border border-cyan-400/30 rounded-2xl max-w-lg w-full p-6 text-left space-y-4 shadow-[0_0_50px_rgba(6,182,212,0.3)] relative my-8 font-mono">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-purple-500 to-blue-500 rounded-t-2xl"></div>

            <div className="border-b border-zinc-800 pb-3 flex justify-between items-start">
              <div>
                <span className="text-cyan-400 text-[9px] uppercase tracking-wider block font-extrabold">
                  System Pre-Flight Telemetry
                </span>
                <h2 className="text-white text-base uppercase font-bold">
                  Review Aerospace Project Details
                </h2>
              </div>
              <button
                onClick={() => setShowConfirmModal(false)}
                className="cursor-pointer text-zinc-500 hover:text-white text-xs font-mono"
              >
                ✕ Cancel
              </button>
            </div>

            <div className="space-y-4 bg-zinc-900/40 p-4 rounded-xl border border-zinc-900 max-h-[400px] overflow-y-auto">
              {/* Preview Image */}
              {pendingProject.imageUrl && (
                <div className="relative aspect-video rounded-lg overflow-hidden border border-zinc-800">
                  <img
                    src={pendingProject.imageUrl}
                    alt={pendingProject.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                  <div className="absolute bottom-2 left-2 text-[10px] text-cyan-300 font-bold bg-neutral-950/80 px-2 py-0.5 rounded border border-cyan-900/40">
                    GRAPHICS PREVIEW OK
                  </div>
                </div>
              )}

              <div className="space-y-3 text-xs text-zinc-300">
                <div>
                  <span className="text-zinc-500 text-[10px] block uppercase font-bold">Project Title:</span>
                  <span className="text-white font-sans text-sm font-semibold">{pendingProject.title}</span>
                </div>

                <div>
                  <span className="text-zinc-500 text-[10px] block uppercase font-bold">Academic Course Module:</span>
                  <span className="text-cyan-400 font-sans">{pendingProject.type}</span>
                </div>

                <div>
                  <span className="text-zinc-500 text-[10px] block uppercase font-bold">Blueprint Description:</span>
                  <p className="text-zinc-400 font-sans text-xs leading-relaxed text-justify whitespace-pre-wrap">{pendingProject.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-3 border-t border-zinc-900 text-[11px]">
                  <div>
                    <span className="text-zinc-500 text-[10px] block uppercase font-bold">Propulsion Type:</span>
                    <span className="text-white font-sans">{pendingProject.parameters.propulsion}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block uppercase font-bold">Payload Configuration:</span>
                    <span className="text-white font-sans">{pendingProject.parameters.payload}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block uppercase font-bold">Fuel Capacity:</span>
                    <span className="text-cyan-400 font-bold font-sans">{pendingProject.parameters.fuel} Liters</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 text-[10px] block uppercase font-bold">Stages Count:</span>
                    <span className="text-purple-400 font-bold font-sans">{pendingProject.parameters.stages} Stage(s)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="cursor-pointer flex-1 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white border border-zinc-800 font-bold py-3 rounded-xl uppercase tracking-wider text-[11px] text-center"
              >
                ✎ Back to Edit
              </button>
              <button
                type="button"
                onClick={handleConfirmPublish}
                className="cursor-pointer flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] text-neutral-950 font-black py-3 rounded-xl uppercase tracking-wider text-[11px] text-center font-bold"
              >
                🚀 Confirm & Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

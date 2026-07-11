import React, { useState, useEffect } from "react";
import { MessageSquare, ThumbsUp, Send, User, Sparkles, Filter, PlusCircle, CheckCircle, Calendar, Users, Trash, Award, Clock } from "lucide-react";
import { db, isConfigured } from "../lib/firebase";
import { collection, doc, getDocs, setDoc } from "firebase/firestore";

const sessionCache: Record<string, string> = {};

interface LiveSession {
  id: string;
  expertName: string;
  expertTitle: string;
  expertAvatar: string;
  topic: string;
  description: string;
  scheduledTime: string;
  status: "upcoming" | "live" | "completed";
  questions: { id: string; author: string; text: string; votes: number; votedBy: string[] }[];
}

interface SpaceExpert {
  id: string;
  name: string;
  title: string;
  avatar: string;
  topics: string[];
  availability: string;
}

const INITIAL_EXPERTS: SpaceExpert[] = [
  {
    id: "exp-1",
    name: "Dr. Elena Rostova",
    title: "Senior Astrophysicist, ESA",
    avatar: "👩‍🔬",
    topics: ["Dark Matter", "Gravitational Lensing", "Galaxy Mergers"],
    availability: "Tuesdays & Thursdays, 16:00 - 19:00 UTC"
  },
  {
    id: "exp-2",
    name: "Dr. Marcus Vance",
    title: "Propulsion Chief, TS Space Program",
    avatar: "👨‍🚀",
    topics: ["MPD Thrusters", "Cryogenic Engines", "Fusion Rockets"],
    availability: "Mondays & Wednesdays, 14:00 - 17:00 UTC"
  },
  {
    id: "exp-3",
    name: "Prof. Arthur Pendelton",
    title: "Astrobiology Lead, Kepler Institute",
    avatar: "🧬",
    topics: ["Ocean Worlds", "Biosignatures", "Extremophiles"],
    availability: "Fridays, 13:00 - 15:00 UTC"
  }
];

const INITIAL_LIVE_SESSIONS: LiveSession[] = [
  {
    id: "session-1",
    expertName: "Dr. Elena Rostova",
    expertTitle: "Senior Astrophysicist, ESA",
    expertAvatar: "👩‍🔬",
    topic: "Dark Matter & Galactic Rotation Anomalies",
    description: "Dr. Rostova discusses latest telemetry on gravitational lensing and dark matter distribution in cluster mergers.",
    scheduledTime: "July 15, 2026 at 19:00 UTC",
    status: "upcoming",
    questions: [
      { id: "q-1-1", author: "Dia Sen", text: "Do you think WIMPs are still the leading candidate for dark matter or are we shifting to axions?", votes: 14, votedBy: [] },
      { id: "q-1-2", author: "Aarav Sharma", text: "How does the James Webb Telescope help in mapping dark matter filaments?", votes: 8, votedBy: [] }
    ]
  },
  {
    id: "session-2",
    expertName: "Dr. Marcus Vance",
    expertTitle: "Propulsion Chief, TS Space Program",
    expertAvatar: "👨‍🚀",
    topic: "Magnetoplasmadynamic (MPD) Thruster Scaling",
    description: "A deep dive into high-impulse electric propulsion scaling for heavy interplanetary payloads.",
    scheduledTime: "July 07, 2026 at 15:30 UTC",
    status: "live",
    questions: [
      { id: "q-2-1", author: "Anish Roy", text: "What is the primary constraint on electrode erosion rates at megawatts of power?", votes: 19, votedBy: [] },
      { id: "q-2-2", author: "Priya Menon", text: "Can solar arrays provide sufficient power density for MPD propulsion at Mars orbit?", votes: 12, votedBy: [] }
    ]
  },
  {
    id: "session-3",
    expertName: "Prof. Arthur Pendelton",
    expertTitle: "Astrobiology Lead, Kepler Institute",
    expertAvatar: "🧬",
    topic: "Biosignatures on Enceladus Plumes",
    description: "Analyzing mass spectrometer reading sequences of organic molecular structures ejected from Enceladus.",
    scheduledTime: "July 01, 2026 at 14:00 UTC",
    status: "completed",
    questions: [
      { id: "q-3-1", author: "Cadet Joshi", text: "Was any methane detected during Cassini's deep plume flybys?", votes: 22, votedBy: [] }
    ]
  }
];

interface Reply {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
}

interface ForumPost {
  id: string;
  title: string;
  category: "Astronomy" | "Rocketry" | "Project Ideas" | "Ask an Expert";
  author: string;
  avatar: string;
  content: string;
  likes: number;
  likedBy: string[];
  replies: Reply[];
  timestamp: string;
}

interface CommunityForumProps {
  currentUser: {
    name: string;
    avatar: string;
    role: string;
  };
  onAwardPoints: (points: number) => void;
  onLogActivity?: (
    type: "quiz" | "lander" | "forum" | "sandbox" | "lesson" | "system",
    title: string,
    description: string,
    status: "success" | "failure" | "info",
    pointsAwarded?: number
  ) => void;
}

const INITIAL_POSTS: ForumPost[] = [
  {
    id: "post-1",
    title: "How do we calculate thermal exit velocity in the de Laval nozzle?",
    category: "Rocketry",
    author: "Anish Roy",
    avatar: "🚀",
    content: "I am trying to calculate the theoretical exit velocity of gas for my project. I know the combustion chamber temperature is around 3200 K and specific heat ratio of 1.2. Does anyone have a handy formula or a cheat sheet?",
    likes: 12,
    likedBy: [],
    timestamp: "2026-06-23T14:22:00.000Z",
    replies: [
      {
        id: "rep-1",
        author: "Instructor Sanyal",
        avatar: "📡",
        content: "Great question, Anish! You need to use the standard Mach exit formula: v_e = sqrt( (2 * gamma * R_u * T_c) / (M * (gamma - 1)) * [1 - (P_e / P_c)^((gamma - 1)/gamma)] ). Plug in your gas molecular weight and throat pressure ratio, and you should get around 2600 m/s for standard hydrolox engines.",
        timestamp: "2026-06-23T16:10:00.000Z"
      }
    ]
  },
  {
    id: "post-2",
    title: "Spotted a fast-moving transit in the Ursa Major constellation!",
    category: "Astronomy",
    author: "Dia Sen",
    avatar: "🧑‍🚀",
    content: "Last night at 11:45 PM, I was calibrating my home telescope looking at Polaris and Ursa Major. Suddenly, a bright white object crossed the field of view in less than 3 seconds! It was moving way too fast for a standard commercial aircraft, and had no flashing strobe lights. ISS transit perhaps?",
    likes: 8,
    likedBy: [],
    timestamp: "2026-06-24T04:15:00.000Z",
    replies: [
      {
        id: "rep-2",
        author: "Priya Menon",
        avatar: "🔭",
        content: "Dia! Check the celestial tracking maps. The ISS did have a visible pass in our region last night at exactly 11:43-11:46 PM heading southeast. You definitely caught the space station! High-five! 🛰️",
        timestamp: "2026-06-24T05:30:00.000Z"
      }
    ]
  },
  {
    id: "post-3",
    title: "Looking for team members: Autonomous CubeSat ADCS payload",
    category: "Project Ideas",
    author: "Aarav Sharma",
    avatar: "🚀",
    content: "I'm sketching a proposal for a 1U CubeSat project focused on magnetic altitude control using simple coil actuators. I need someone strong with Arduino/C++ firmware and solar budgeting calculations. Drop a message if you're interested in collaborating!",
    likes: 5,
    likedBy: [],
    timestamp: "2026-06-20T18:00:00.000Z", // Set to >3 days ago to trigger the AI auto-response rule
    replies: []
  },
  {
    id: "post-4",
    title: "Explain how Hawking Radiation actually leaks mass from black holes?",
    category: "Ask an Expert",
    author: "Dia Sen",
    avatar: "🧑‍🚀",
    content: "I understand that virtual particle-antiparticle pairs form near the event horizon, and one falls in while the other escapes. But how does that cause the black hole to LOSE mass if something is falling into it? Shouldn't its mass increase?",
    likes: 18,
    likedBy: [],
    timestamp: "2026-06-25T01:30:00.000Z",
    replies: [
      {
        id: "rep-3",
        author: "Tanvir Sadat",
        avatar: "🌌",
        content: "Dia, this is a classic paradox! The key lies in energy conservation. The escaping particle has positive mass-energy. Because the total energy of the vacuum must be zero, the particle that falls into the event horizon must acquire negative energy relative to an observer at infinity. Thus, the black hole absorbs negative energy, decreasing its total mass by exactly the energy of the escaping particle. Science is wonderfully counter-intuitive!",
        timestamp: "2026-06-25T02:45:00.000Z"
      }
    ]
  }
];

export default function CommunityForum({ currentUser, onAwardPoints, onLogActivity }: CommunityForumProps) {
  const [posts, setPosts] = useState<ForumPost[]>([]);

  // --- Live Q&A Sessions & Experts State Management ---
  const [liveSessions, setLiveSessions] = useState<LiveSession[]>(() => {
    try {
      const stored = localStorage.getItem("ssh_live_sessions");
      return stored ? JSON.parse(stored) : INITIAL_LIVE_SESSIONS;
    } catch (e) {
      return INITIAL_LIVE_SESSIONS;
    }
  });

  const [experts, setExperts] = useState<SpaceExpert[]>(() => {
    try {
      const stored = localStorage.getItem("ssh_experts");
      return stored ? JSON.parse(stored) : INITIAL_EXPERTS;
    } catch (e) {
      return INITIAL_EXPERTS;
    }
  });

  // Local state for interactive features
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [newQuestionText, setNewQuestionText] = useState("");
  const [activeExpertSubView, setActiveExpertSubView] = useState<"sessions" | "experts">("sessions");

  // Admin scheduling form states
  const [adminSelectedExpertId, setAdminSelectedExpertId] = useState("");
  const [adminTopic, setAdminTopic] = useState("");
  const [adminDescription, setAdminDescription] = useState("");
  const [adminTime, setAdminTime] = useState("");
  const [adminStatus, setAdminStatus] = useState<"upcoming" | "live" | "completed">("upcoming");

  // Admin new expert form states
  const [newExpertName, setNewExpertName] = useState("");
  const [newExpertTitle, setNewExpertTitle] = useState("");
  const [newExpertAvatar, setNewExpertAvatar] = useState("👩‍🔬");
  const [newExpertTopics, setNewExpertTopics] = useState("");
  const [newExpertAvailability, setNewExpertAvailability] = useState("");

  // Persist Live Sessions & Experts to local storage when changed
  useEffect(() => {
    localStorage.setItem("ssh_live_sessions", JSON.stringify(liveSessions));
  }, [liveSessions]);

  useEffect(() => {
    localStorage.setItem("ssh_experts", JSON.stringify(experts));
  }, [experts]);

  // Handlers
  const handleAddQuestion = (sessionId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    const session = liveSessions.find(s => s.id === sessionId);
    const isLiveQuestion = session?.status === "live";

    const newQ = {
      id: `q-${Date.now()}`,
      author: currentUser.name || "Guest Cadet",
      text: (isLiveQuestion ? "[🔴 LIVE] " : "") + newQuestionText.trim(),
      votes: 0,
      votedBy: [] as string[]
    };

    setLiveSessions(prev =>
      prev.map(s => {
        if (s.id === sessionId) {
          return {
            ...s,
            questions: [...s.questions, newQ]
          };
        }
        return s;
      })
    );

    setNewQuestionText("");
    onAwardPoints(10);
    if (onLogActivity) {
      onLogActivity(
        "forum",
        "Submitted Live Q&A Question",
        `Submitted an academic query for the expert panel session. Unlocked +10 XP.`,
        "success",
        10
      );
    }
  };

  const handleUpvoteQuestion = (sessionId: string, questionId: string) => {
    setLiveSessions(prev =>
      prev.map(s => {
        if (s.id === sessionId) {
          return {
            ...s,
            questions: s.questions.map(q => {
              if (q.id === questionId) {
                const user = currentUser.name || "Guest";
                const hasVoted = q.votedBy.includes(user);
                const updatedVotedBy = hasVoted
                  ? q.votedBy.filter(u => u !== user)
                  : [...q.votedBy, user];
                const delta = hasVoted ? -1 : 1;
                return {
                  ...q,
                  votes: q.votes + delta,
                  votedBy: updatedVotedBy
                };
              }
              return q;
            })
          };
        }
        return s;
      })
    );
  };

  const handleDeleteQuestion = (sessionId: string, questionId: string) => {
    if (currentUser.role !== "admin" && currentUser.role !== "teacher") return;

    setLiveSessions(prev =>
      prev.map(s => {
        if (s.id === sessionId) {
          return {
            ...s,
            questions: s.questions.filter(q => q.id !== questionId)
          };
        }
        return s;
      })
    );

    if (onLogActivity) {
      onLogActivity(
        "system",
        "Q&A Question Moderated",
        `Admin '${currentUser.name}' deleted an inappropriate live session question.`,
        "info"
      );
    }
  };

  const handleCreateLiveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== "admin" && currentUser.role !== "teacher") return;
    if (!adminTopic.trim() || !adminSelectedExpertId) return;

    const selectedExp = experts.find(ex => ex.id === adminSelectedExpertId);
    if (!selectedExp) return;

    const newSession: LiveSession = {
      id: `session-${Date.now()}`,
      expertName: selectedExp.name,
      expertTitle: selectedExp.title,
      expertAvatar: selectedExp.avatar,
      topic: adminTopic.trim(),
      description: adminDescription.trim() || `Interplanetary symposium on ${adminTopic.trim()} with ${selectedExp.name}.`,
      scheduledTime: adminTime.trim() || "TBD",
      status: adminStatus,
      questions: []
    };

    setLiveSessions([newSession, ...liveSessions]);
    setAdminTopic("");
    setAdminDescription("");
    setAdminTime("");
    if (onLogActivity) {
      onLogActivity(
        "system",
        "New Live Q&A Session Scheduled",
        `Admin scheduled live academy conference: '${newSession.topic}' with ${newSession.expertName}.`,
        "success"
      );
    }
  };

  const handleCreateExpert = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== "admin" && currentUser.role !== "teacher") return;
    if (!newExpertName.trim() || !newExpertTitle.trim()) return;

    const newExp: SpaceExpert = {
      id: `exp-${Date.now()}`,
      name: newExpertName.trim(),
      title: newExpertTitle.trim(),
      avatar: newExpertAvatar,
      topics: newExpertTopics.split(",").map(t => t.trim()).filter(Boolean),
      availability: newExpertAvailability.trim() || "By appointment via TS Space Net"
    };

    setExperts([...experts, newExp]);
    setNewExpertName("");
    setNewExpertTitle("");
    setNewExpertTopics("");
    setNewExpertAvailability("");

    if (onLogActivity) {
      onLogActivity(
        "system",
        "Expert Profile Added",
        `Invited expert '${newExp.name}' successfully integrated into academy availability matrix.`,
        "success"
      );
    }
  };

  const handleDeleteLiveSession = (sessionId: string) => {
    if (currentUser.role !== "admin" && currentUser.role !== "teacher") return;
    setLiveSessions(prev => prev.filter(s => s.id !== sessionId));
    setSelectedSessionId(null);
    if (onLogActivity) {
      onLogActivity(
        "system",
        "Live Session Moderated",
        `Admin '${currentUser.name}' canceled and removed live session.`,
        "info"
      );
    }
  };

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  // New Post Draft states
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostCategory, setNewPostCategory] = useState<ForumPost["category"]>("Astronomy");
  const [newPostContent, setNewPostContent] = useState("");

  // New Reply state
  const [newReplyContent, setNewReplyContent] = useState("");

  // AI Auto-response states
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  // Load and seed posts from Firestore
  useEffect(() => {
    if (!isConfigured) {
      try {
        const stored = sessionCache["ssh_forum_posts"];
        setPosts(stored ? JSON.parse(stored) : INITIAL_POSTS);
      } catch (e) {
        setPosts(INITIAL_POSTS);
      }
      return;
    }

    const loadForumPosts = async () => {
      try {
        const snap = await getDocs(collection(db, "forum_posts"));
        const fetched = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }) as ForumPost);
        if (fetched.length > 0) {
          fetched.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          setPosts(fetched);
        } else {
          // seed initial posts
          for (const post of INITIAL_POSTS) {
            await setDoc(doc(db, "forum_posts", post.id), post);
          }
          setPosts(INITIAL_POSTS);
        }
      } catch (e) {
        console.error("Failed to load forum posts from Firestore", e);
        setPosts(INITIAL_POSTS);
      }
    };
    loadForumPosts();
  }, []);

  // Sync state modifications to database
  useEffect(() => {
    if (posts.length === 0) return;
    try {
      sessionCache["ssh_forum_posts"] = JSON.stringify(posts);
      if (isConfigured) {
        posts.forEach(async (post) => {
          try {
            await setDoc(doc(db, "forum_posts", post.id), post);
          } catch (err) {
            console.error("Failed to sync post to Firestore:", post.id, err);
          }
        });
      }
    } catch (e) {
      console.warn("Could not save forum posts to session cache", e);
    }
  }, [posts]);

  // Trigger AI Auto Response when opening a post older than 3 days with no replies or no AI reply
  useEffect(() => {
    if (!selectedPostId) return;
    const post = posts.find(p => p.id === selectedPostId);
    if (!post) return;

    const postTime = new Date(post.timestamp).getTime();
    const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
    const isUnansweredOver3Days = (Date.now() - postTime > threeDaysMs) && 
      !post.replies.some(r => r.author === "TS AI Expert Tutor");

    if (isUnansweredOver3Days && !isAiGenerating) {
      generateAiAutoResponse(post);
    }
  }, [selectedPostId]);

  const generateAiAutoResponse = async (post: ForumPost) => {
    setIsAiGenerating(true);
    try {
      const prompt = `You are the TS Space Program AI Expert Tutor on the Space Scholars Hub forum. A student posted this under the category '${post.category}':
Title: "${post.title}"
Post Content: "${post.content}"

Since this post has been unanswered for more than 3 days, please write an exceptionally detailed, accurate, and encouraging expert reply. Use bullet points or math/technical formulas where helpful. Keep your tone highly intellectual, supportive, and structured. Do not use generic introductions; jump straight into the explanation or answer.`;

      const response = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          context: {
            category: post.category,
            title: post.title,
            author: post.author
          }
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact AI API");
      }

      const data = await response.json();
      if (data && data.text) {
        const aiReply: Reply = {
          id: `rep-ai-${Date.now()}`,
          author: "TS AI Expert Tutor",
          avatar: "🤖",
          content: data.text,
          timestamp: new Date().toISOString()
        };

        setPosts(prevPosts =>
          prevPosts.map(p => {
            if (p.id === post.id) {
              if (p.replies.some(r => r.author === "TS AI Expert Tutor")) {
                return p;
              }
              return {
                ...p,
                replies: [...p.replies, aiReply]
              };
            }
            return p;
          })
        );
      }
    } catch (err) {
      console.error("Failed to generate AI response:", err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const newPost: ForumPost = {
      id: `post-${Date.now()}`,
      title: newPostTitle,
      category: newPostCategory,
      author: currentUser.name || "Guest Cadet",
      avatar: currentUser.avatar || "🪐",
      content: newPostContent,
      likes: 0,
      likedBy: [],
      timestamp: new Date().toISOString(),
      replies: []
    };

    setPosts([newPost, ...posts]);
    setNewPostTitle("");
    setNewPostContent("");
    setIsCreatingPost(false);

    // Gamification Reward: +15 Stardust points for community post!
    onAwardPoints(15);
    if (onLogActivity) {
      onLogActivity(
        "forum",
        `Created Discussion: ${newPost.title}`,
        `Published a new discussion thread under the '${newPost.category}' category.`,
        "success",
        15
      );
    }
  };

  const handleCreateReply = (postId: string) => {
    if (!newReplyContent.trim()) return;

    const newReply: Reply = {
      id: `rep-${Date.now()}`,
      author: currentUser.name || "Guest Cadet",
      avatar: currentUser.avatar || "🪐",
      content: newReplyContent,
      timestamp: new Date().toISOString()
    };

    setPosts(prevPosts =>
      prevPosts.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            replies: [...post.replies, newReply]
          };
        }
        return post;
      })
    );

    setNewReplyContent("");

    // Gamification Reward: +10 Stardust points for community reply!
    onAwardPoints(10);
    const parentPost = posts.find(p => p.id === postId);
    if (onLogActivity && parentPost) {
      onLogActivity(
        "forum",
        `Replied to Thread: ${parentPost.title}`,
        `Contributed an answer reply on the discussion network.`,
        "success",
        10
      );
    }
  };

  const handleLikePost = (postId: string) => {
    setPosts(prevPosts =>
      prevPosts.map(post => {
        if (post.id === postId) {
          const userName = currentUser.name || "Guest";
          const alreadyLiked = post.likedBy.includes(userName);
          const updatedLikedBy = alreadyLiked
            ? post.likedBy.filter(name => name !== userName)
            : [...post.likedBy, userName];
          return {
            ...post,
            likes: alreadyLiked ? post.likes - 1 : post.likes + 1,
            likedBy: updatedLikedBy
          };
        }
        return post;
      })
    );
  };

  const filteredPosts = activeCategory === "All"
    ? posts
    : posts.filter(post => post.category === activeCategory);

  const activePost = posts.find(p => p.id === selectedPostId);

  return (
    <div className="space-y-6 text-left">
      {/* Header bar */}
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-cyan-400 font-mono text-xs uppercase block tracking-wider">COLLABORATIVE INTEL NETWORK</span>
          <h2 className="text-2xl font-black text-white uppercase">COMMUNITY SPACE FORUM</h2>
          <p className="text-xs text-zinc-400 pt-0.5">Discuss research, pitch project ideas, post celestial observations, or query academy experts.</p>
        </div>
        <button
          onClick={() => {
            if (currentUser.name === "Guest Cadet") return;
            setIsCreatingPost(true);
            setSelectedPostId(null);
          }}
          disabled={currentUser.name === "Guest Cadet"}
          className={`cursor-pointer font-bold font-mono text-xs px-5 py-2.5 rounded-xl uppercase flex items-center gap-1.5 transition ${
            currentUser.name === "Guest Cadet"
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
              : "bg-cyan-500 text-neutral-950 hover:bg-cyan-400"
          }`}
        >
          <PlusCircle className="w-4 h-4" /> Create Discussion
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Topic Filters */}
        <div className="lg:col-span-3 space-y-3">
          <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 space-y-2">
            <h3 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2 mb-3">
              <Filter className="w-3.5 h-3.5" /> Topic Sectors
            </h3>
            {["All", "Astronomy", "Rocketry", "Project Ideas", "Ask an Expert", "Live Sessions"].map(cat => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => { setActiveCategory(cat); setSelectedPostId(null); setIsCreatingPost(false); }}
                  className={`w-full text-left text-xs font-semibold font-mono py-2 px-3 rounded-lg border transition ${
                    isActive
                      ? "bg-cyan-950/40 border-cyan-500/40 text-cyan-400 font-bold"
                      : "bg-transparent border-transparent text-zinc-400 hover:bg-zinc-900/50 hover:text-white"
                  }`}
                >
                  {cat === "All" ? "🌌 All Discussions" : cat === "Astronomy" ? "🔭 Astronomy" : cat === "Rocketry" ? "🚀 Rocketry" : cat === "Project Ideas" ? "💡 Project Ideas" : cat === "Ask an Expert" ? "📡 Ask an Expert" : "📅 Live Q&A Sessions"}
                </button>
              );
            })}
          </div>

          <div className="bg-gradient-to-br from-cyan-950/20 to-purple-950/20 p-4 rounded-xl border border-cyan-500/10 text-xs text-zinc-400 space-y-2">
            <h4 className="font-bold text-white uppercase font-mono flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" /> Interaction Rewards
            </h4>
            <p className="leading-relaxed">Participate in our educational academy discussions to earn verified Stardust Points immediately!</p>
            <ul className="space-y-1 text-[10px] font-mono text-cyan-400">
              <li>• Publish a new topic: +15 Points</li>
              <li>• Reply to a thread: +10 Points</li>
            </ul>
          </div>
        </div>

        {/* Right column: Content Viewer */}
        <div className="lg:col-span-9 space-y-4">
          {activeCategory === "Live Sessions" ? (
            <div className="space-y-6">
              {/* Header inside right column or section tabs */}
              <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <div className="flex gap-4">
                  <button
                    onClick={() => setActiveExpertSubView("sessions")}
                    className={`font-mono text-xs uppercase pb-2 px-1 border-b-2 transition ${
                      activeExpertSubView === "sessions"
                        ? "border-cyan-500 text-cyan-400 font-extrabold"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    📅 Interactive Sessions ({liveSessions.length})
                  </button>
                  <button
                    onClick={() => setActiveExpertSubView("experts")}
                    className={`font-mono text-xs uppercase pb-2 px-1 border-b-2 transition ${
                      activeExpertSubView === "experts"
                        ? "border-cyan-500 text-cyan-400 font-extrabold"
                        : "border-transparent text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    🎓 Expert Advisor Panel ({experts.length})
                  </button>
                </div>
              </div>

              {activeExpertSubView === "sessions" ? (
                <div className="space-y-6">
                  {/* Admin Session Scheduler Form */}
                  {(currentUser.role === "admin" || currentUser.role === "teacher") && (
                    <div className="bg-zinc-950 border border-purple-500/10 rounded-2xl p-5 space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-xl pointer-events-none"></div>
                      <div className="flex items-center gap-2 border-b border-zinc-900 pb-2">
                        <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-black">⚙️ ADMIN SCHEDULING CONSOLE</span>
                      </div>

                      <form onSubmit={handleCreateLiveSession} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Invited Expert Advisor</label>
                            <select
                              required
                              value={adminSelectedExpertId}
                              onChange={e => setAdminSelectedExpertId(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                            >
                              <option value="">-- Select Registered Expert --</option>
                              {experts.map(ex => (
                                <option key={ex.id} value={ex.id}>
                                  {ex.name} ({ex.title})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Broadcast Time / Recurrence</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. July 18, 2026 at 18:00 UTC"
                              value={adminTime}
                              onChange={e => setAdminTime(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="md:col-span-2 space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Interactive Topic</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Gravitational Anomaly Field Equations"
                              value={adminTopic}
                              onChange={e => setAdminTopic(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Initial Status</label>
                            <select
                              value={adminStatus}
                              onChange={e => setAdminStatus(e.target.value as LiveSession["status"])}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                            >
                              <option value="upcoming">📅 Upcoming</option>
                              <option value="live">🔴 Live Now</option>
                              <option value="completed">✓ Completed</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-mono text-zinc-500 uppercase">Session Description & Agenda</label>
                          <textarea
                            rows={2}
                            placeholder="Detail the academic topics or simulation labs scheduled during this symposium..."
                            value={adminDescription}
                            onChange={e => setAdminDescription(e.target.value)}
                            className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-sans"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs py-2.5 rounded-lg uppercase font-bold tracking-wider transition cursor-pointer shadow-lg"
                        >
                          ➕ Publish Live Academy Session
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Sessions Stream */}
                  <div className="space-y-4">
                    {liveSessions.length === 0 ? (
                      <div className="bg-zinc-900/10 border border-zinc-800/40 rounded-2xl py-12 text-center text-xs text-zinc-500 font-mono">
                        📡 No live expert sessions scheduled on the academy matrix.
                      </div>
                    ) : (
                      liveSessions.map(session => {
                        const isExpanded = selectedSessionId === session.id;
                        return (
                          <div
                            key={session.id}
                            className={`bg-zinc-950 border rounded-2xl transition-all relative overflow-hidden text-left ${
                              isExpanded
                                ? "border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.05)]"
                                : "border-zinc-900 hover:border-zinc-800"
                            }`}
                          >
                            {/* Inner glowing accent for live session */}
                            {session.status === "live" && (
                              <div className="absolute top-0 left-0 w-full h-[3px] bg-red-500 animate-pulse"></div>
                            )}

                            <div
                              onClick={() => {
                                setSelectedSessionId(isExpanded ? null : session.id);
                                setNewQuestionText("");
                              }}
                              className="p-5 flex flex-col sm:flex-row items-start justify-between gap-4 cursor-pointer"
                            >
                              <div className="flex gap-4 items-start">
                                <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl shadow-inner shrink-0">
                                  {session.expertAvatar}
                                </div>
                                <div className="space-y-1 min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[10px] font-bold text-cyan-400 font-mono truncate">
                                      {session.expertName}
                                    </span>
                                    <span className="text-[9px] font-mono text-zinc-500">
                                      ({session.expertTitle})
                                    </span>
                                  </div>
                                  <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-tight truncate">
                                    {session.topic}
                                  </h3>
                                  <p className="text-[11px] text-zinc-400 font-sans line-clamp-2">
                                    {session.description}
                                  </p>
                                </div>
                              </div>

                              <div className="flex sm:flex-col items-end gap-2 shrink-0 w-full sm:w-auto border-t sm:border-t-0 border-zinc-900 pt-3 sm:pt-0">
                                {session.status === "live" ? (
                                  <span className="text-[9px] font-mono uppercase bg-red-950 text-red-400 border border-red-500/20 px-2.5 py-1 rounded-full flex items-center gap-1.5 animate-pulse font-extrabold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping"></span>
                                    🔴 Broadcast Live Now
                                  </span>
                                ) : session.status === "completed" ? (
                                  <span className="text-[9px] font-mono uppercase bg-green-950/30 text-green-400 border border-green-500/20 px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                                    ✓ Completed Archive
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-mono uppercase bg-zinc-900 text-zinc-400 border border-zinc-800 px-2.5 py-1 rounded-full flex items-center gap-1">
                                    📅 Upcoming Session
                                  </span>
                                )}

                                <div className="flex items-center gap-1.5 text-[10px] font-mono text-zinc-500 pt-1">
                                  <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                  <span className="truncate max-w-[150px]">{session.scheduledTime}</span>
                                </div>
                              </div>
                            </div>

                            {/* Expanded Interactive Q&A Area */}
                            {isExpanded && (
                              <div className="border-t border-zinc-900 bg-zinc-950/60 p-5 space-y-5">
                                <div className="space-y-3">
                                  <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                                    <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">
                                      Academic Q&A Stream ({session.questions.length} queries)
                                    </span>
                                    {currentUser.role === "admin" && (
                                      <button
                                        onClick={() => handleDeleteLiveSession(session.id)}
                                        className="text-[9px] font-mono text-red-400 hover:text-red-300 transition flex items-center gap-1 bg-red-950/20 px-2 py-0.5 rounded border border-red-500/10 cursor-pointer"
                                      >
                                        <Trash className="w-3 h-3" /> Cancel Session
                                      </button>
                                    )}
                                  </div>

                                  {session.questions.length === 0 ? (
                                    <div className="text-center py-6 text-[11px] font-mono text-zinc-500">
                                      No questions submitted yet. Be the first to query our expert panels!
                                    </div>
                                  ) : (
                                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                                      {session.questions
                                        .sort((a, b) => b.votes - a.votes)
                                        .map(q => {
                                          const user = currentUser.name || "Guest";
                                          const isVoted = q.votedBy.includes(user);
                                          return (
                                            <div
                                              key={q.id}
                                              className="bg-zinc-900/40 border border-zinc-850/60 rounded-xl p-3 flex items-start justify-between gap-3"
                                            >
                                              <div className="space-y-1">
                                                <div className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-500">
                                                  <span className="font-bold text-zinc-300">{q.author}</span>
                                                  <span>•</span>
                                                  <span>Interstellar Query</span>
                                                </div>
                                                <p className="text-xs text-zinc-200 font-sans leading-relaxed">
                                                  {q.text}
                                                </p>
                                              </div>

                                              <div className="flex items-center gap-2 shrink-0">
                                                <button
                                                  onClick={() => handleUpvoteQuestion(session.id, q.id)}
                                                  className={`font-mono text-[9px] px-2.5 py-1 rounded border transition flex items-center gap-1 cursor-pointer ${
                                                    isVoted
                                                      ? "bg-cyan-500 text-neutral-950 border-cyan-400 font-black shadow-md"
                                                      : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white"
                                                  }`}
                                                >
                                                  <ThumbsUp className="w-2.5 h-2.5" /> Upvoted ({q.votes})
                                                </button>

                                                {(currentUser.role === "admin" || currentUser.role === "teacher") && (
                                                  <button
                                                    onClick={() => handleDeleteQuestion(session.id, q.id)}
                                                    className="p-1 rounded bg-red-950/20 text-red-400 hover:text-red-300 border border-red-500/10 cursor-pointer"
                                                    title="Moderate query"
                                                  >
                                                    <Trash className="w-3 h-3" />
                                                  </button>
                                                )}
                                              </div>
                                            </div>
                                          );
                                        })}
                                    </div>
                                  )}
                                </div>

                                {/* Form to submit a question */}
                                {currentUser.name === "Guest Cadet" ? (
                                  <div className="bg-zinc-900/20 border border-zinc-850 p-3 rounded-xl text-center text-[10px] font-mono text-zinc-500">
                                    🔑 Join or sign in to submit academic questions to the invited experts.
                                  </div>
                                ) : (
                                  <form onSubmit={(e) => handleAddQuestion(session.id, e)} className="space-y-2">
                                    <label className="text-[9px] font-mono text-zinc-500 uppercase block pl-1">
                                      {session.status === "live" ? "💬 Submit Real-time Academic Question" : "💬 Submit Query in Advance"}
                                    </label>
                                    <div className="flex gap-2">
                                      <input
                                        type="text"
                                        required
                                        maxLength={180}
                                        value={newQuestionText}
                                        onChange={e => setNewQuestionText(e.target.value)}
                                        placeholder={session.status === "live" ? "Ask a real-time question live..." : "Submit a formal science query..."}
                                        className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-cyan-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-white"
                                      />
                                      <button
                                        type="submit"
                                        className="bg-cyan-500 hover:bg-cyan-400 text-neutral-950 px-4 rounded-lg transition font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer shrink-0"
                                      >
                                        <Send className="w-3.5 h-3.5" /> Ask Expert
                                      </button>
                                    </div>
                                    <span className="text-[8px] text-zinc-500 font-mono block pl-1">
                                      💡 Asking an expert awards +10 XP immediately.
                                    </span>
                                  </form>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Admin Create Expert Profile */}
                  {(currentUser.role === "admin" || currentUser.role === "teacher") && (
                    <div className="bg-zinc-950 border border-purple-500/10 rounded-2xl p-5 space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-xl pointer-events-none"></div>
                      <div className="flex items-center gap-2 border-b border-zinc-900 pb-2">
                        <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest font-black">⚙️ ADVISORY PANEL MANAGER</span>
                      </div>

                      <form onSubmit={handleCreateExpert} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Expert Name</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Dr. Arthur Pendelton"
                              value={newExpertName}
                              onChange={e => setNewExpertName(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Professional Title / Affiliation</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Lead Astrobiologist, Kepler Lab"
                              value={newExpertTitle}
                              onChange={e => setNewExpertTitle(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Representative Emoji Avatar</label>
                            <select
                              value={newExpertAvatar}
                              onChange={e => setNewExpertAvatar(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-sans"
                            >
                              <option value="👩‍🔬">👩‍🔬 Astrophysicist</option>
                              <option value="👨‍🚀">👨‍🚀 Astronaut / Engineer</option>
                              <option value="🧬">🧬 Astrobiologist</option>
                              <option value="🔭">🔭 Astronomer</option>
                              <option value="🚀">🚀 Propulsion Expert</option>
                              <option value="📡">📡 Telecom Expert</option>
                              <option value="🛸">🛸 Theoretical Cosmologist</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Advisory Availability Schedule</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Fridays, 13:00 - 15:00 UTC"
                              value={newExpertAvailability}
                              onChange={e => setNewExpertAvailability(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-mono text-zinc-500 uppercase">Specialized Research Fields (comma separated)</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Biosignatures, extremophiles, ocean worlds"
                              value={newExpertTopics}
                              onChange={e => setNewExpertTopics(e.target.value)}
                              className="w-full bg-zinc-900 border border-zinc-850 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs py-2.5 rounded-lg uppercase font-bold tracking-wider transition cursor-pointer shadow-lg"
                        >
                          ➕ Register Panel Expert Profile
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Experts Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {experts.map(expert => (
                      <div
                        key={expert.id}
                        className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 flex gap-4 text-left hover:border-zinc-800 transition"
                      >
                        <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-850 flex items-center justify-center text-2xl shadow-inner shrink-0">
                          {expert.avatar}
                        </div>

                        <div className="space-y-3 min-w-0 flex-1">
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-black text-white uppercase tracking-tight">
                              {expert.name}
                            </h4>
                            <span className="text-[10px] font-mono text-zinc-500 block truncate">
                              {expert.title}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-widest block font-extrabold">Specialties</span>
                            <div className="flex flex-wrap gap-1">
                              {expert.topics.map((field, i) => (
                                <span
                                  key={i}
                                  className="text-[9px] font-mono bg-cyan-950/20 text-cyan-400 border border-cyan-500/10 px-1.5 py-0.5 rounded"
                                >
                                  {field}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-2 border-t border-zinc-900 flex items-center gap-1.5 text-[9px] font-mono text-zinc-400">
                            <Clock className="w-3.5 h-3.5 text-zinc-500" />
                            <span className="truncate">{expert.availability}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : isCreatingPost ? (
            /* Create Post Form */
            <form onSubmit={handleCreatePost} className="bg-zinc-950 border border-cyan-950/40 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <span className="text-xs font-mono text-cyan-400 uppercase">Initialize Discussion Capsule</span>
                <button
                  type="button"
                  onClick={() => setIsCreatingPost(false)}
                  className="text-xs text-zinc-500 hover:text-white font-mono"
                >
                  Cancel
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-500 uppercase">Discussion Title</label>
                <input
                  type="text"
                  required
                  value={newPostTitle}
                  onChange={e => setNewPostTitle(e.target.value)}
                  placeholder="e.g. Hohmann orbit fuel budgeting calculations"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase">Category Sector</label>
                  <select
                    value={newPostCategory}
                    onChange={e => setNewPostCategory(e.target.value as ForumPost["category"])}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Astronomy">Astronomy</option>
                    <option value="Rocketry">Rocketry</option>
                    <option value="Project Ideas">Project Ideas</option>
                    <option value="Ask an Expert">Ask an Expert</option>
                  </select>
                </div>
                <div className="space-y-1 flex items-end">
                  <div className="bg-cyan-950/30 border border-cyan-400/10 rounded-lg p-3 w-full text-[10px] text-cyan-400 font-mono">
                    👤 Publishing signal as: <strong>{currentUser.name}</strong>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-500 uppercase">Body Content</label>
                <textarea
                  required
                  rows={5}
                  value={newPostContent}
                  onChange={e => setNewPostContent(e.target.value)}
                  placeholder="Draft your query or ideas here. Share equations, parameters or coordinates..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-sans"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-neutral-950 font-extrabold text-xs py-3 rounded-lg uppercase transition"
              >
                Broadcast Discussion to Network
              </button>
            </form>
          ) : selectedPostId && activePost ? (
            /* Post Thread Detail View */
            <div className="space-y-6">
              {/* Post Header / Actions */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 space-y-4">
                <button
                  onClick={() => setSelectedPostId(null)}
                  className="text-xs text-cyan-400 hover:text-white font-mono flex items-center gap-1"
                >
                  ← Back to Discussion Stream
                </button>

                <div className="border-b border-zinc-900 pb-4">
                  <span className="text-[10px] font-mono uppercase bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-400/20">
                    {activePost.category}
                  </span>
                  <h3 className="text-lg font-bold text-white uppercase block pt-2">{activePost.title}</h3>
                  <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-mono pt-1">
                    <span>{activePost.avatar} {activePost.author}</span>
                    <span>•</span>
                    <span>{new Date(activePost.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed font-sans">{activePost.content}</p>

                <div className="flex items-center justify-between border-t border-zinc-900 pt-4">
                  <button
                    onClick={() => handleLikePost(activePost.id)}
                    className={`flex items-center gap-1 text-[10px] font-mono px-3 py-1.5 rounded-lg border transition ${
                      activePost.likedBy.includes(currentUser.name)
                        ? "bg-cyan-500 text-neutral-950 border-cyan-400 font-bold"
                        : "bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> Likes ({activePost.likes})
                  </button>
                  <span className="text-[10px] text-zinc-500 font-mono">📡 Signal secure</span>
                </div>
              </div>

              {/* Replies Thread */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono text-zinc-400 uppercase tracking-widest block pl-2">
                  Replies Capsule ({activePost.replies.length})
                </h4>

                {activePost.replies.map(reply => (
                  <div key={reply.id} className="bg-zinc-900/40 border border-zinc-800/40 rounded-xl p-4 flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xs shrink-0">
                      {reply.avatar}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-cyan-400">{reply.author}</strong>
                        <span className="text-[9px] font-mono text-zinc-600">
                          {new Date(reply.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 font-sans leading-relaxed text-justify whitespace-pre-line">{reply.content}</p>
                    </div>
                  </div>
                ))}

                {isAiGenerating && (
                  <div className="bg-zinc-900/40 border border-purple-500/20 rounded-xl p-4 flex gap-3 animate-pulse">
                    <div className="w-7 h-7 rounded-full bg-purple-950 border border-purple-500/20 flex items-center justify-center text-xs shrink-0">
                      🤖
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <strong className="text-xs text-purple-400 font-mono">TS AI Expert Tutor (Formulating response...)</strong>
                        <span className="text-[9px] font-mono text-zinc-600">Uplink active</span>
                      </div>
                      <p className="text-xs text-zinc-450 font-mono leading-relaxed italic">
                        🤖 Thread has remained unanswered for 3+ days. Formulating deep academic guidance...
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Add Reply Box */}
              {currentUser.name === "Guest Cadet" ? (
                <div className="bg-zinc-900/20 border border-zinc-850 p-4 rounded-xl text-center text-xs text-zinc-500 font-mono">
                  🔑 Deauthorized signals. Join or sign in to participate in discussion threads.
                </div>
              ) : (
                <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 space-y-3">
                  <label className="text-[10px] font-mono text-zinc-500 uppercase block pl-1">Add Reply</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newReplyContent}
                      onChange={e => setNewReplyContent(e.target.value)}
                      placeholder="Input feedback, math corrections, or inquiries..."
                      className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-cyan-500 focus:outline-none rounded-lg px-3 py-2 text-xs text-white"
                    />
                    <button
                      onClick={() => handleCreateReply(activePost.id)}
                      className="bg-cyan-500 hover:bg-cyan-400 text-neutral-950 px-4 rounded-lg transition font-bold text-xs flex items-center justify-center gap-1 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" /> Reply
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Discussion Posts List */
            <div className="space-y-3">
              {filteredPosts.length === 0 ? (
                <div className="bg-zinc-900/10 border border-zinc-800/40 rounded-2xl py-12 text-center text-xs text-zinc-500 font-mono">
                  📡 No discussions active in the {activeCategory} sector.
                </div>
              ) : (
                filteredPosts.map(post => {
                  const postTime = new Date(post.timestamp).getTime();
                  const isOlderThan3Days = (Date.now() - postTime) > (3 * 24 * 60 * 60 * 1000);
                  const hasAiReply = post.replies.some(r => r.author === "TS AI Expert Tutor");
                  const isUnansweredOver3Days = isOlderThan3Days && !hasAiReply && post.replies.length === 0;

                  return (
                  <div
                    key={post.id}
                    onClick={() => setSelectedPostId(post.id)}
                    className="cursor-pointer bg-zinc-950 hover:bg-zinc-900/60 border border-zinc-900 hover:border-zinc-800 rounded-xl p-5 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] font-mono uppercase bg-zinc-900 text-cyan-400 px-2 py-0.5 rounded border border-cyan-500/10">
                          {post.category}
                        </span>
                        {isUnansweredOver3Days && (
                          <span className="text-[9px] font-mono uppercase bg-yellow-950/80 text-yellow-400 px-2 py-0.5 rounded border border-yellow-500/20 flex items-center gap-0.5 animate-pulse">
                            ⚠️ Unanswered 3d+ (AI active)
                          </span>
                        )}
                        {hasAiReply && (
                          <span className="text-[9px] font-mono uppercase bg-purple-950/80 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20 flex items-center gap-0.5 font-bold">
                            🤖 AI Tutor Answered
                          </span>
                        )}
                        <span className="text-[10px] text-zinc-500 font-mono">
                          {post.avatar} {post.author}
                        </span>
                      </div>
                      <h4 className="text-xs font-mono font-bold text-white uppercase leading-tight">
                        {post.title}
                      </h4>
                      <p className="text-[11px] text-zinc-400 line-clamp-1 font-sans">
                        {post.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono text-zinc-500 sm:shrink-0">
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="w-3.5 h-3.5" /> {post.likes}
                      </span>
                      <span className="flex items-center gap-1 bg-zinc-900 border border-zinc-850 px-2.5 py-1 rounded">
                        <MessageSquare className="w-3.5 h-3.5 text-cyan-400" /> {post.replies.length}
                      </span>
                    </div>
                  </div>
                );
              })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

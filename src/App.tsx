import React, { useState } from "react";
import { 
  Cloud, 
  BookOpen, 
  Video, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  Send, 
  Loader2, 
  RotateCcw,
  Sparkles,
  Search,
  FileText,
  User,
  CheckCircle,
  ThumbsUp,
  MessageSquare,
  ArrowRight,
  Paperclip
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { reviewHomework, getConceptGuide, HomeworkReview, ConceptGuide } from "./services/gemini";
import { extractTextFromFile } from "./services/fileProcessor";

type Tab = 'homework' | 'concept';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('homework');
  const [loading, setLoading] = useState(false);
  const [homeworkContent, setHomeworkContent] = useState("");
  const [traineeName, setTraineeName] = useState("");
  const [conceptName, setConceptName] = useState("");
  const [homeworkReview, setHomeworkReview] = useState<HomeworkReview | null>(null);
  const [conceptGuide, setConceptGuide] = useState<ConceptGuide | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileLoading, setFileLoading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileLoading(true);
    setError(null);
    try {
      const text = await extractTextFromFile(file);
      setHomeworkContent(text);
    } catch (err: any) {
      setError(err.message || "Failed to extract text from file.");
      console.error(err);
    } finally {
      setFileLoading(false);
      // Reset input value to allow uploading same file again
      e.target.value = "";
    }
  };

  const handleReviewHomework = async () => {
    if (!homeworkContent.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await reviewHomework(homeworkContent, traineeName);
      setHomeworkReview(result);
      setConceptGuide(null);
    } catch (err) {
      setError("Failed to process homework. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExploreConcept = async () => {
    if (!conceptName.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getConceptGuide(conceptName);
      setConceptGuide(result);
      setHomeworkReview(null);
    } catch (err) {
      setError("Failed to generate concept guide. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setHomeworkReview(null);
    setConceptGuide(null);
    setHomeworkContent("");
    setConceptName("");
    setTraineeName("");
    setError(null);
  };

  return (
    <div className="min-h-screen font-sans selection:bg-azure-blue/20">
      {/* Header */}
      <header className="bg-white border-b border-border-color sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 19.5H22L12 2Z" fill="#0078D4"/>
              <path opacity="0.6" d="M9.5 12L2 19.5H17L9.5 12Z" fill="#50E6FF"/>
            </svg>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-azure-blue uppercase">Azure Review Portal</h1>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {traineeName && (
              <div className="text-[11px] text-text-secondary hidden sm:block">
                Trainee: <strong className="text-text-main">{traineeName}</strong>
              </div>
            )}
            <button 
              onClick={reset}
              className="p-1.5 hover:bg-bg-light rounded-[3px] transition-colors text-text-secondary border border-transparent hover:border-border-color"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-4 space-y-6">
            <div className="prof-card !p-0 overflow-hidden">
              <div className="flex border-b border-border-color">
                <button
                  onClick={() => setActiveTab('homework')}
                  className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-all ${
                    activeTab === 'homework' 
                      ? "text-azure-blue border-b-2 border-azure-blue bg-azure-blue/5" 
                      : "text-text-secondary hover:text-text-main"
                  }`}
                >
                  Homework Reviewer
                </button>
                <button
                  onClick={() => setActiveTab('concept')}
                  className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-all ${
                    activeTab === 'concept' 
                      ? "text-azure-blue border-b-2 border-azure-blue bg-azure-blue/5" 
                      : "text-text-secondary hover:text-text-main"
                  }`}
                >
                  Concept Explorer
                </button>
              </div>

              <div className="p-5 space-y-4">
                {activeTab === 'homework' ? (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.1em] flex items-center gap-1.5">
                        <User className="w-3 h-3" /> Trainee Name
                      </label>
                      <input 
                        type="text"
                        value={traineeName}
                        onChange={(e) => setTraineeName(e.target.value)}
                        placeholder="e.g. Paul Jayaprakash"
                        className="w-full bg-white border border-border-color rounded-[3px] px-3 py-2 text-sm focus:outline-none focus:border-azure-blue transition-all shadow-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.1em] flex items-center gap-1.5">
                          <FileText className="w-3 h-3" /> Homework Content
                        </label>
                        <label className={`cursor-pointer text-[10px] font-bold text-azure-blue uppercase tracking-widest hover:text-azure-dark transition-colors flex items-center gap-1 ${fileLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                          {fileLoading ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Paperclip className="w-3 h-3" />
                          )}
                          {fileLoading ? 'Extracting...' : 'Upload File'}
                          <input 
                            type="file" 
                            className="hidden" 
                            onChange={handleFileChange} 
                            disabled={fileLoading}
                            accept=".txt,.md,.pdf,.docx,.js,.ts,.py,.sh,.tf,.json,.yaml,.yml,.sql" 
                          />
                        </label>
                      </div>
                      <textarea 
                        value={homeworkContent}
                        onChange={(e) => setHomeworkContent(e.target.value)}
                        placeholder="Paste Azure commands, logs, or text here, or upload a file..."
                        className="w-full h-80 bg-white border border-border-color rounded-[3px] px-3 py-2.5 focus:outline-none focus:border-azure-blue transition-all font-mono text-xs resize-none shadow-sm"
                      />
                    </div>
                    <button 
                      onClick={handleReviewHomework}
                      disabled={loading || !homeworkContent.trim()}
                      className="w-full bg-azure-blue text-white text-xs font-bold uppercase tracking-widest py-3 rounded-[3px] hover:bg-azure-dark active:transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Sparkles className="w-4 h-4" /> Start Review</>}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-text-secondary uppercase tracking-[0.1em] flex items-center gap-1.5">
                        <Search className="w-3 h-3" /> Azure Concept
                      </label>
                      <input 
                        type="text"
                        value={conceptName}
                        onChange={(e) => setConceptName(e.target.value)}
                        placeholder="e.g. Azure Load Balancer"
                        className="w-full bg-white border border-border-color rounded-[3px] px-3 py-2 text-sm focus:outline-none focus:border-azure-blue transition-all shadow-sm"
                        onKeyDown={(e) => e.key === 'Enter' && handleExploreConcept()}
                      />
                    </div>
                    <button 
                      onClick={handleExploreConcept}
                      disabled={loading || !conceptName.trim()}
                      className="w-full bg-azure-blue text-white text-xs font-bold uppercase tracking-widest py-3 rounded-[3px] hover:bg-azure-dark active:transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Search className="w-4 h-4" /> Explore Concept</>}
                    </button>
                  </>
                )}
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#FFF4CE] border border-[#F8D22A] p-4 rounded-[4px] flex items-start gap-3 text-text-main"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-warning" />
                  <p className="text-xs font-semibold">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Output */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {homeworkReview && (
                <motion.div 
                  key="hw-review"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-5"
                >
                  {/* Verdict Banner */}
                  <div className={`p-4 rounded-[4px] flex items-center justify-between border ${
                    homeworkReview.finalVerdict.includes('Excellent') || homeworkReview.finalVerdict.includes('Good')
                      ? "bg-[#DFF6DD] border-[#107C10] text-[#107C10]"
                      : homeworkReview.finalVerdict.includes('Needs Correction')
                        ? "bg-[#FDE7E9] border-[#A80000] text-[#A80000]"
                        : "bg-[#FFF4CE] border-[#F8D22A] text-text-main"
                  }`}>
                    <div>
                      <h4 className="font-bold text-base leading-tight">{homeworkReview.finalVerdict}</h4>
                      <div className="text-[11px] opacity-80 font-medium">Technical assessment complete. Insights and refinements generated below.</div>
                    </div>
                    <div className="bg-azure-blue/10 text-azure-blue px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-azure-blue/20">
                      AI Review
                    </div>
                  </div>

                  <div className="grid md:grid-cols-12 gap-5">
                    <div className="md:col-span-7 space-y-5">
                      {/* Coordinator Feedback */}
                      <div className="prof-card">
                        <div className="prof-card-title">Coordinator Feedback</div>
                        <div className="prof-feedback-box group relative">
                          <button 
                            onClick={() => navigator.clipboard.writeText(homeworkReview.humanizedFeedback)}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-[9px] font-bold uppercase tracking-widest text-azure-blue bg-white border border-border-color px-1.5 py-0.5 rounded shadow-sm"
                          >
                            Copy
                          </button>
                          "{homeworkReview.humanizedFeedback}"
                        </div>
                      </div>

                      {/* Technical Assessment */}
                      <div className="prof-card">
                        <div className="prof-card-title">Technical Assessment</div>
                        <div className="prof-technical-review prose-invert">
                          <pre className="whitespace-pre-wrap font-mono m-0 text-inherit leading-relaxed">
                            {homeworkReview.technicalReview}
                          </pre>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-1.5 pt-4 border-t border-border-color">
                          {homeworkReview.improvementTips.map((tip, idx) => (
                            <span key={idx} className="prof-tip-pill">
                              ✅ {tip}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-5 space-y-5">
                      {/* Resources */}
                      <div className="prof-card">
                        <div className="prof-card-title">Learning Resources</div>
                        <div className="space-y-4">
                          {homeworkReview.recommendedLinks.map((link, idx) => (
                            <div key={idx} className="border-b border-border-color last:border-0 pb-3 last:pb-0">
                              <a 
                                href={link.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-azure-blue font-semibold text-[13px] hover:underline decoration-azure-blue/30 underline-offset-2 block mb-0.5"
                              >
                                {link.title}
                              </a>
                              <p className="text-[11px] text-text-secondary leading-tight">{link.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Video Tutorials */}
                      <div className="prof-card">
                        <div className="prof-card-title">Video Tutorials</div>
                        <div className="space-y-3">
                          {homeworkReview.recommendedVideos.map((video, idx) => (
                            <div key={idx} className="flex gap-3 items-start group">
                              <div className={`w-12 h-10 shrink-0 rounded-[2px] flex items-center justify-center text-[8px] font-bold text-white shadow-sm ${
                                video.category.toLowerCase().includes('youtube') ? 'bg-[#CC0000]' : 'bg-[#252526]'
                              }`}>
                                {video.category.toLowerCase().includes('youtube') ? 'YT' : 'MS'}
                              </div>
                              <div className="min-w-0">
                                <a 
                                  href={video.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-text-main font-semibold text-[12px] group-hover:text-azure-blue transition-colors line-clamp-1 block"
                                >
                                  {video.title}
                                </a>
                                <p className="text-[11px] text-text-secondary line-clamp-2">{video.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {conceptGuide && (
                <motion.div 
                  key="concept-guide"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-5"
                >
                  <div className="prof-card space-y-6">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-azure-blue uppercase tracking-widest">Concept Overview</span>
                      <h2 className="text-2xl font-extrabold tracking-tight text-text-main">{conceptGuide.name}</h2>
                    </div>
                    <div className="prof-feedback-box border-azure-blue">
                      {conceptGuide.overview}
                    </div>

                    <div className="bg-[#2D2D2D] p-5 rounded-[4px] text-white space-y-3">
                      <h3 className="text-xs font-bold text-[#50E6FF] uppercase tracking-widest flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Practice Task
                      </h3>
                      <p className="text-xs leading-relaxed opacity-90">{conceptGuide.practiceTask}</p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-8 pt-4">
                      <div className="space-y-4">
                        <div className="prof-card-title !mb-3">Official Learning</div>
                        <div className="space-y-3">
                          {[...conceptGuide.learnLinks, ...conceptGuide.docLinks].map((link, idx) => (
                            <div key={idx} className="border-b border-border-color last:border-0 pb-3 last:pb-0">
                              <a 
                                href={link.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-azure-blue font-semibold text-[13px] hover:underline block mb-0.5"
                              >
                                {link.title}
                              </a>
                              <p className="text-[11px] text-text-secondary leading-tight">{link.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="prof-card-title !mb-3">Video Tutorials</div>
                        <div className="space-y-4">
                          {[...conceptGuide.videoLinks.official, ...conceptGuide.videoLinks.youtube].map((video, idx) => (
                            <div key={idx} className="flex gap-3 items-start group">
                              <div className={`w-12 h-10 shrink-0 rounded-[2px] flex items-center justify-center text-[8px] font-bold text-white shadow-sm ${
                                video.title.toLowerCase().includes('youtube') || idx > 1 ? 'bg-[#CC0000]' : 'bg-[#252526]'
                              }`}>
                                {video.title.toLowerCase().includes('youtube') || idx > 1 ? 'YT' : 'MS'}
                              </div>
                              <div className="min-w-0">
                                <a 
                                  href={video.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-text-main font-semibold text-[12px] group-hover:text-azure-blue transition-colors line-clamp-1 block"
                                >
                                  {video.title}
                                </a>
                                <p className="text-[11px] text-text-secondary line-clamp-2">{video.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {!homeworkReview && !conceptGuide && !loading && (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-8 bg-white rounded-[4px] border border-border-color shadow-sm"
                >
                  <div className="bg-azure-blue/5 p-6 rounded-full mb-6">
                    <Cloud className="w-12 h-12 text-azure-blue/40" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">Azure Review Portal</h2>
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-6">Cloud Engineer Training Program</p>
                  <p className="text-sm text-text-secondary max-w-sm mb-8 leading-relaxed">
                    Submit a trainee's homework for a professional technical review or explore Azure concepts for curated self-learning resources.
                  </p>
                  <div className="flex gap-3">
                    <div className="px-5 py-2.5 bg-bg-light rounded-[4px] border border-border-color flex items-center gap-2">
                      <ThumbsUp className="w-4 h-4 text-azure-blue" />
                      <span className="text-[10px] font-bold text-text-main uppercase tracking-widest">Supportive</span>
                    </div>
                    <div className="px-5 py-2.5 bg-bg-light rounded-[4px] border border-border-color flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-azure-blue" />
                      <span className="text-[10px] font-bold text-text-main uppercase tracking-widest">Accurate</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {loading && (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full min-h-[500px] flex flex-col items-center justify-center text-center p-8"
                >
                  <div className="relative mb-8">
                    <div className="w-24 h-24 border-4 border-azure-blue/10 border-t-azure-blue rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Cloud className="w-10 h-10 text-azure-blue animate-pulse" />
                    </div>
                  </div>
                  <h2 className="text-xl font-bold mb-2">Analyzing Azure Expertise...</h2>
                  <p className="text-gray-500 max-w-xs transition-all animate-pulse duration-1000">
                    {activeTab === 'homework' 
                      ? "Scanning commands, validating outputs, and preparing humanized feedback..."
                      : "Curating official Microsoft documentation and high-quality video resources..."}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-12 mt-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm font-semibold text-gray-400 uppercase tracking-[0.2em] mb-4">Azure Cloud Engineer Training Program</p>
          <div className="flex justify-center items-center gap-6">
            <span className="text-xs font-medium px-4 py-2 bg-gray-50 text-gray-500 rounded-full border border-gray-100">Official Review Tool</span>
            <span className="text-xs font-medium px-4 py-2 bg-gray-50 text-gray-500 rounded-full border border-gray-100">AI-Powered Assistant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

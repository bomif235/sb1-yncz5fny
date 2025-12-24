import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Code2,
  Monitor,
  Smartphone,
  RotateCcw,
  Download,
  Github,
  ExternalLink,
  Plus,
  X,
  Copy,
  Check,
  Send,
  Sparkles,
  Loader2,
  Zap,
  Lock,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Circle,
  Clock,
} from 'lucide-react';
import { Preview } from './Preview';

interface WorkspaceProps {
  code: string;
  onReset: () => void;
  editsRemaining?: number;
  isEditing?: boolean;
  onEdit?: (editRequest: string, currentCode: string) => Promise<string | null>;
}

type ViewMode = 'preview' | 'code';
type DeviceMode = 'desktop' | 'mobile';

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant' | 'thinking';
  content: string;
  timestamp: Date;
  thinkingSteps?: ThinkingStep[];
  thinkingDuration?: number;
}

interface ThinkingStep {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed';
}

export function Workspace({ code, onReset, editsRemaining = 3, isEditing = false, onEdit }: WorkspaceProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [showGitHubModal, setShowGitHubModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [editInput, setEditInput] = useState('');
  const [chatPanelOpen, setChatPanelOpen] = useState(true);
  const [thinkingExpanded, setThinkingExpanded] = useState(true);
  const [thinkingStartTime, setThinkingStartTime] = useState<number | null>(null);
  const [thinkingDuration, setThinkingDuration] = useState(0);
  const [currentThinkingSteps, setCurrentThinkingSteps] = useState<ThinkingStep[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', type: 'assistant', content: 'Your app is ready! Feel free to ask me to make any changes.', timestamp: new Date() }
  ]);

  const processedCode = useMemo(() => code.trim(), [code]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isEditing]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isEditing && thinkingStartTime) {
      interval = setInterval(() => {
        setThinkingDuration(Math.floor((Date.now() - thinkingStartTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isEditing, thinkingStartTime]);

  useEffect(() => {
    if (isEditing) {
      setThinkingStartTime(Date.now());
      setThinkingDuration(0);
      setCurrentThinkingSteps([
        { id: '1', label: 'Understanding request', status: 'active' },
        { id: '2', label: 'Planning changes', status: 'pending' },
        { id: '3', label: 'Writing code', status: 'pending' },
        { id: '4', label: 'Validating output', status: 'pending' },
      ]);

      const timers = [
        setTimeout(() => setCurrentThinkingSteps(prev => prev.map(s =>
          s.id === '1' ? { ...s, status: 'completed' } :
          s.id === '2' ? { ...s, status: 'active' } : s
        )), 1500),
        setTimeout(() => setCurrentThinkingSteps(prev => prev.map(s =>
          s.id === '2' ? { ...s, status: 'completed' } :
          s.id === '3' ? { ...s, status: 'active' } : s
        )), 3500),
        setTimeout(() => setCurrentThinkingSteps(prev => prev.map(s =>
          s.id === '3' ? { ...s, status: 'completed' } :
          s.id === '4' ? { ...s, status: 'active' } : s
        )), 6000),
      ];

      return () => timers.forEach(clearTimeout);
    } else {
      setThinkingStartTime(null);
      setCurrentThinkingSteps([]);
    }
  }, [isEditing]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([processedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'app.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [processedCode]);

  const handleCopyCode = useCallback(() => {
    navigator.clipboard.writeText(processedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [processedCode]);

  const handleRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  const handleSubmitEdit = useCallback(async () => {
    if (!editInput.trim() || !onEdit || isEditing) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: editInput.trim(),
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);
    const currentInput = editInput.trim();
    setEditInput('');

    const result = await onEdit(currentInput, processedCode);
    if (result) {
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Done! I\'ve updated your app with the requested changes.',
        timestamp: new Date(),
        thinkingDuration: thinkingDuration
      };
      setChatMessages(prev => [...prev, assistantMessage]);
      setRefreshKey(prev => prev + 1);
    } else {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Sorry, I couldn\'t complete that change. Please try again or rephrase your request.',
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    }
  }, [editInput, onEdit, isEditing, processedCode, thinkingDuration]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitEdit();
    }
  }, [handleSubmitEdit]);

  const getPreviewStyle = () => {
    if (deviceMode === 'mobile') {
      return {
        width: '375px',
        height: '100%',
        margin: '0 auto',
      };
    }
    return {
      width: '100%',
      height: '100%',
    };
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />;
      case 'active':
        return <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />;
      default:
        return <Circle className="w-3.5 h-3.5 text-zinc-600" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-screen flex bg-[#08080c]"
    >
      <AnimatePresence mode="wait">
        {chatPanelOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 420, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="h-full flex flex-col bg-zinc-900/60 backdrop-blur-xl border-r border-white/[0.06] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <span className="text-sm font-medium text-zinc-200">Chat</span>
              </div>
              <div className="flex items-center gap-3">
                {onEdit && (
                  <div className="flex items-center gap-1.5 px-2.5 py-1 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span className="text-xs text-cyan-300 font-medium">{editsRemaining}</span>
                  </div>
                )}
                <button
                  onClick={() => setChatPanelOpen(false)}
                  className="p-1.5 hover:bg-white/[0.06] rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-zinc-500" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
              {chatMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] px-4 py-3 text-[13px] leading-relaxed ${
                      msg.type === 'user'
                        ? 'bg-gradient-to-r from-cyan-500/90 to-emerald-500/90 text-white rounded-2xl rounded-br-md shadow-lg shadow-cyan-500/10'
                        : 'bg-zinc-800/60 text-zinc-300 rounded-2xl rounded-bl-md border border-white/[0.06]'
                    }`}
                  >
                    {msg.content}
                    {msg.thinkingDuration && msg.thinkingDuration > 0 && (
                      <div className="mt-2 pt-2 border-t border-white/10">
                        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Completed in {msg.thinkingDuration}s
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {isEditing && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-zinc-800/40 rounded-xl border border-white/[0.06] overflow-hidden"
                >
                  <button
                    onClick={() => setThinkingExpanded(!thinkingExpanded)}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-400" />
                      <span className="text-xs text-zinc-400">Thought for {thinkingDuration}s</span>
                    </div>
                    {thinkingExpanded ? (
                      <ChevronUp className="w-4 h-4 text-zinc-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-zinc-500" />
                    )}
                  </button>

                  <AnimatePresence>
                    {thinkingExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/[0.06]"
                      >
                        <div className="px-4 py-3 space-y-2">
                          {currentThinkingSteps.map((step) => (
                            <div key={step.id} className="flex items-center gap-2.5">
                              {getStepIcon(step.status)}
                              <span className={`text-xs ${
                                step.status === 'active' ? 'text-zinc-300' :
                                step.status === 'completed' ? 'text-zinc-500' : 'text-zinc-600'
                              }`}>
                                {step.label}
                                {step.status === 'active' && '...'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
              <div ref={chatEndRef} />
            </div>

            {onEdit && (
              <div className="p-4">
                <motion.div
                  className="relative bg-zinc-800/40 rounded-2xl border border-white/[0.08] overflow-hidden shadow-xl shadow-black/20"
                  whileFocus={{ borderColor: 'rgba(34, 211, 238, 0.3)' }}
                >
                  <div className="flex items-end gap-2 p-2">
                    <textarea
                      value={editInput}
                      onChange={(e) => setEditInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Describe your changes..."
                      rows={1}
                      className="flex-1 bg-transparent px-3 py-2.5 text-[13px] text-white placeholder:text-zinc-500 focus:outline-none resize-none min-h-[40px] max-h-[120px]"
                      disabled={isEditing || editsRemaining <= 0}
                      style={{ lineHeight: '1.5' }}
                    />
                    <button
                      onClick={handleSubmitEdit}
                      disabled={!editInput.trim() || isEditing || editsRemaining <= 0}
                      className="p-2.5 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white rounded-xl hover:opacity-90 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex-shrink-0"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-4 pb-3 pt-1">
                    <div className="flex items-center gap-1.5">
                      <Zap className="w-3 h-3 text-amber-400/70" />
                      <span className="text-[10px] text-zinc-600">Fast model for simple edits</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900/40 backdrop-blur-sm border-b border-white/[0.06]">
          <div className="flex items-center gap-1">
            {!chatPanelOpen && (
              <button
                onClick={() => setChatPanelOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04] transition-all mr-1"
              >
                <ChevronRight className="w-4 h-4" />
                <MessageSquare className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setViewMode('preview')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'preview'
                  ? 'bg-white/[0.08] text-white'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
              }`}
            >
              <Globe className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={() => setViewMode('code')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'code'
                  ? 'bg-white/[0.08] text-white'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
              }`}
            >
              <Code2 className="w-4 h-4" />
              Code
            </button>
            <div className="w-px h-5 bg-white/[0.06] mx-1" />
            <button
              onClick={onReset}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04] transition-all"
              title="New Project"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-2 px-3 py-1.5 text-zinc-400 hover:text-white text-sm font-medium rounded-lg hover:bg-white/[0.04] transition-all"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              onClick={() => setShowGitHubModal(true)}
              className="flex items-center gap-2 px-3 py-1.5 text-zinc-400 hover:text-white text-sm font-medium rounded-lg hover:bg-white/[0.04] transition-all"
            >
              <Github className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden p-4 bg-[#08080c]">
          {viewMode === 'preview' && (
            <div className="flex-1 flex flex-col bg-zinc-900/50 rounded-2xl border border-white/[0.06] overflow-hidden shadow-2xl shadow-black/50">
              <div className="flex items-center gap-3 px-4 py-3 bg-zinc-800/50 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f57] shadow-sm shadow-red-500/30" />
                  <div className="w-3 h-3 rounded-full bg-[#febc2e] shadow-sm shadow-yellow-500/30" />
                  <div className="w-3 h-3 rounded-full bg-[#28c840] shadow-sm shadow-green-500/30" />
                </div>

                <div className="flex-1 flex items-center justify-center">
                  <div className="flex items-center gap-2 px-4 py-1.5 bg-zinc-900/80 rounded-lg border border-white/[0.06] min-w-[300px]">
                    <Lock className="w-3 h-3 text-emerald-400" />
                    <span className="text-xs text-zinc-400 font-mono">your-app.shipit.dev</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setDeviceMode('desktop')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      deviceMode === 'desktop' ? 'text-white bg-white/[0.08]' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
                    }`}
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeviceMode('mobile')}
                    className={`p-1.5 rounded-lg transition-colors ${
                      deviceMode === 'mobile' ? 'text-white bg-white/[0.08]' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.04]'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-white/[0.06] mx-1" />
                  <button
                    onClick={handleRefresh}
                    className="p-1.5 hover:bg-white/[0.04] rounded-lg transition-colors"
                    title="Refresh"
                  >
                    <RotateCcw className="w-4 h-4 text-zinc-400" />
                  </button>
                </div>
              </div>

              <div
                className="flex-1 overflow-hidden"
                style={deviceMode === 'mobile' ? { display: 'flex', justifyContent: 'center', alignItems: 'stretch', background: '#18181b', padding: '16px 0' } : { display: 'flex', flexDirection: 'column' }}
              >
                <div
                  style={getPreviewStyle()}
                  className={deviceMode === 'mobile' ? 'rounded-xl border border-zinc-700 bg-white overflow-hidden shadow-2xl' : 'h-full w-full'}
                >
                  <Preview key={refreshKey} htmlContent={processedCode} />
                </div>
              </div>
            </div>
          )}

          {viewMode === 'code' && (
            <div className="flex-1 bg-zinc-900/50 rounded-2xl border border-white/[0.06] overflow-auto">
              <pre className="p-4 text-zinc-300 font-mono text-sm">
                <code>{processedCode}</code>
              </pre>
            </div>
          )}
        </div>
      </div>

      {showGitHubModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900/95 backdrop-blur-xl rounded-2xl border border-white/[0.08] p-6 max-w-md w-full mx-4 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Export to GitHub</h3>
              <button
                onClick={() => setShowGitHubModal(false)}
                className="p-1.5 hover:bg-white/[0.06] rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-zinc-400" />
              </button>
            </div>
            <p className="text-zinc-400 text-sm mb-6">
              To upload this code to GitHub, download the file first and then push it to your repository.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => {
                  handleDownload();
                  setShowGitHubModal(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white text-black font-semibold rounded-xl hover:bg-zinc-200 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Code
              </button>
              <a
                href="https://github.com/new"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 text-white font-medium rounded-xl hover:bg-zinc-700 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Create New Repository
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

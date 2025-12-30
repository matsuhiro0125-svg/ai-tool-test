import React, { useState } from 'react';
import { generatePostIdeas, parseRawTextToPosts } from '../services/gemini';
import { Post, LoadingState } from '../types';
import { Wand2, FileInput, Plus, Loader2 } from 'lucide-react';

interface GeneratorProps {
  onAddPosts: (posts: Post[]) => void;
  onNavigate: (view: 'dashboard') => void;
}

export const Generator: React.FC<GeneratorProps> = ({ onAddPosts, onNavigate }) => {
  const [mode, setMode] = useState<'generate' | 'parse'>('generate');
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(10);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState<LoadingState>(LoadingState.IDLE);
  const [generatedPreview, setGeneratedPreview] = useState<Post[]>([]);

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(LoadingState.LOADING);
    try {
      const posts = await generatePostIdeas(topic, startDate, count);
      setGeneratedPreview(posts);
      setLoading(LoadingState.SUCCESS);
    } catch (e) {
      setLoading(LoadingState.ERROR);
    }
  };

  const handleParse = async () => {
    if (!rawText) return;
    setLoading(LoadingState.LOADING);
    try {
      const posts = await parseRawTextToPosts(rawText);
      setGeneratedPreview(posts);
      setLoading(LoadingState.SUCCESS);
    } catch (e) {
      setLoading(LoadingState.ERROR);
    }
  };

  const confirmPosts = () => {
    onAddPosts(generatedPreview);
    onNavigate('dashboard');
  };

  return (
    <div className="animate-fade-in pb-20">
      <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <Wand2 className="w-6 h-6 text-brand-500" />
        投稿案を作成・追加
      </h2>

      {/* Mode Switcher */}
      <div className="flex bg-slate-100 p-1 rounded-xl mb-6">
        <button
          onClick={() => { setMode('generate'); setGeneratedPreview([]); setLoading(LoadingState.IDLE); }}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${mode === 'generate' ? 'bg-white shadow text-brand-600' : 'text-slate-500'}`}
        >
            <Wand2 className="w-4 h-4" /> AI生成
        </button>
        <button
          onClick={() => { setMode('parse'); setGeneratedPreview([]); setLoading(LoadingState.IDLE); }}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${mode === 'parse' ? 'bg-white shadow text-brand-600' : 'text-slate-500'}`}
        >
            <FileInput className="w-4 h-4" /> テキスト読込
        </button>
      </div>

      {loading === LoadingState.SUCCESS && generatedPreview.length > 0 ? (
        <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex justify-between items-center">
                <span className="text-green-800 font-bold">{generatedPreview.length}件の投稿案を作成しました</span>
            </div>
            <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-2">
                {generatedPreview.map((post, i) => (
                    <div key={i} className="bg-white p-3 rounded-lg border border-slate-200 text-sm">
                        <div className="text-xs text-brand-500 font-bold mb-1">{post.date}</div>
                        {post.content}
                    </div>
                ))}
            </div>
            <div className="flex gap-3 pt-4">
                <button 
                    onClick={() => { setGeneratedPreview([]); setLoading(LoadingState.IDLE); }}
                    className="flex-1 py-3 text-slate-500 font-bold bg-slate-100 rounded-xl hover:bg-slate-200"
                >
                    キャンセル
                </button>
                <button 
                    onClick={confirmPosts}
                    className="flex-1 py-3 text-white font-bold bg-brand-500 rounded-xl hover:bg-brand-600 shadow-lg shadow-brand-200 flex items-center justify-center gap-2"
                >
                    <Plus className="w-5 h-5" /> 全て保存する
                </button>
            </div>
        </div>
      ) : (
        <div className="space-y-6">
            {mode === 'generate' ? (
                <>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">どんな投稿を作りますか？</label>
                        <textarea
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder="例: フリーランスの生存戦略について、少し辛口で役立つ情報を30件"
                            className="w-full p-4 border rounded-xl bg-white focus:ring-2 focus:ring-brand-500 outline-none min-h-[120px]"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">開始日</label>
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full p-3 border rounded-xl bg-white focus:ring-2 focus:ring-brand-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">件数</label>
                            <select 
                                value={count}
                                onChange={(e) => setCount(Number(e.target.value))}
                                className="w-full p-3 border rounded-xl bg-white focus:ring-2 focus:ring-brand-500 outline-none"
                            >
                                <option value={5}>5件 (お試し)</option>
                                <option value={10}>10件</option>
                                <option value={30}>30件 (1ヶ月分)</option>
                            </select>
                        </div>
                    </div>
                    <button
                        onClick={handleGenerate}
                        disabled={loading === LoadingState.LOADING || !topic}
                        className="w-full py-4 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                    >
                        {loading === LoadingState.LOADING ? <Loader2 className="animate-spin" /> : <Wand2 className="w-5 h-5" />}
                        AIで生成する
                    </button>
                </>
            ) : (
                <>
                     <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">テキスト貼り付け</label>
                        <textarea
                            value={rawText}
                            onChange={(e) => setRawText(e.target.value)}
                            placeholder={`例:\n4/1 新年度の挨拶...\n4/2 今日のランチは...\n\n日付と内容が含まれていればAIが自動解析します。`}
                            className="w-full p-4 border rounded-xl bg-white focus:ring-2 focus:ring-brand-500 outline-none min-h-[200px]"
                        />
                    </div>
                     <button
                        onClick={handleParse}
                        disabled={loading === LoadingState.LOADING || !rawText}
                        className="w-full py-4 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                    >
                        {loading === LoadingState.LOADING ? <Loader2 className="animate-spin" /> : <FileInput className="w-5 h-5" />}
                        解析して読み込む
                    </button>
                </>
            )}
        </div>
      )}
    </div>
  );
};

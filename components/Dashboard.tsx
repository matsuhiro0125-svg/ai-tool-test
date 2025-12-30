import React, { useState, useMemo } from 'react';
import { Post } from '../types';
import { CheckCircle, Calendar, AlertCircle, ExternalLink } from 'lucide-react';

interface DashboardProps {
  posts: Post[];
  onMarkPosted: (id: string) => void;
  onNavigate: (view: 'generator') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ posts, onMarkPosted, onNavigate }) => {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  
  const targetPost = useMemo(() => {
    return posts.find(p => p.date === selectedDate && p.status === 'draft');
  }, [posts, selectedDate]);

  const upcomingCount = posts.filter(p => p.status === 'draft').length;
  const postedCount = posts.filter(p => p.status === 'posted').length;

  const handlePostToX = () => {
    if (!targetPost) return;
    const text = encodeURIComponent(targetPost.content);
    const url = `https://twitter.com/intent/tweet?text=${text}`;
    window.open(url, '_blank');
    
    // Optimistic UI interaction: ask if they posted
    const confirmed = window.confirm("Xを開きました。投稿は完了しましたか？\n「OK」を押すと投稿済みにステータスを変更します。");
    if (confirmed) {
      onMarkPosted(targetPost.id);
    }
  };

  const openXHome = () => {
    window.open('https://x.com', '_blank');
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Stock</div>
            <div className="text-2xl font-bold text-slate-800">{upcomingCount}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
            <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">Posted</div>
            <div className="text-2xl font-bold text-brand-600">{postedCount}</div>
        </div>
      </div>

      {/* Action Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="bg-gradient-to-r from-brand-500 to-brand-600 p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-white/20 text-white border-none rounded px-2 py-1 text-sm font-bold focus:ring-2 focus:ring-white/50 outline-none cursor-pointer placeholder-white"
                />
            </div>
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                {targetPost ? 'Ready' : 'No Task'}
            </span>
        </div>
        
        <div className="p-6">
            {targetPost ? (
                <>
                    <div className="bg-slate-50 p-4 rounded-xl text-slate-800 text-lg leading-relaxed border border-slate-200 mb-6">
                        {targetPost.content}
                    </div>
                    <div className="flex flex-col gap-3">
                        <button 
                            onClick={handlePostToX}
                            className="w-full bg-black hover:bg-slate-800 text-white font-bold py-4 px-6 rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
                        >
                            <span className="text-xl">𝕏</span> 
                            <span>今すぐ投稿する</span>
                        </button>
                        <button 
                            onClick={() => onMarkPosted(targetPost.id)}
                            className="w-full text-slate-500 hover:text-slate-700 py-2 text-sm flex items-center justify-center gap-1"
                        >
                            <CheckCircle className="w-4 h-4" />
                            手動で完了にする
                        </button>
                    </div>
                </>
            ) : (
                <div className="text-center py-8">
                    <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-slate-300" />
                    </div>
                    <h3 className="text-slate-600 font-medium mb-2">この日の予定はありません</h3>
                    <p className="text-slate-400 text-sm mb-6">日付を変更するか、新しい投稿案を作成してください。</p>
                    <button 
                        onClick={() => onNavigate('generator')}
                        className="bg-brand-50 text-brand-600 hover:bg-brand-100 font-medium py-2 px-6 rounded-lg transition-colors"
                    >
                        投稿案を作成する
                    </button>
                </div>
            )}
        </div>
        
        <div className="bg-slate-50 p-3 border-t border-slate-100 flex justify-center">
            <button onClick={openXHome} className="text-slate-400 text-xs flex items-center gap-1 hover:text-brand-500 transition-colors">
                <ExternalLink className="w-3 h-3" />
                X(Twitter)を開く
            </button>
        </div>
      </div>

      {/* Helper Tip */}
      <div className="bg-blue-50 p-4 rounded-xl flex gap-3 items-start border border-blue-100">
        <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
            <h4 className="text-blue-700 font-bold text-sm mb-1">使い方ヒント</h4>
            <p className="text-blue-600 text-xs leading-relaxed">
                カレンダーの日付を変更して、過去や未来の投稿も管理できます。「Xを開く」ボタンでいつでもタイムラインを確認できます。
            </p>
        </div>
      </div>
    </div>
  );
};
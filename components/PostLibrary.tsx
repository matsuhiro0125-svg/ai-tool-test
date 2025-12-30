import React, { useState } from 'react';
import { Post } from '../types';
import { Trash2, Edit2, CheckCircle, Circle, Send } from 'lucide-react';

interface PostLibraryProps {
  posts: Post[];
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onUpdate: (id: string, newContent: string) => void;
}

export const PostLibrary: React.FC<PostLibraryProps> = ({ posts, onDelete, onToggleStatus, onUpdate }) => {
  const [filter, setFilter] = useState<'all' | 'draft' | 'posted'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  // Sort by date descending
  const sortedPosts = [...posts].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const filteredPosts = sortedPosts.filter(post => {
    if (filter === 'all') return true;
    return post.status === filter;
  });

  const startEditing = (post: Post) => {
    setEditingId(post.id);
    setEditContent(post.content);
  };

  const saveEditing = (id: string) => {
    onUpdate(id, editContent);
    setEditingId(null);
  };

  return (
    <div className="animate-fade-in pb-20">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">投稿ストック一覧</h2>
        <div className="flex bg-slate-200 rounded-lg p-1 text-xs">
            {['all', 'draft', 'posted'].map((f) => (
                <button
                    key={f}
                    onClick={() => setFilter(f as any)}
                    className={`px-3 py-1.5 rounded-md capitalize transition-all ${filter === f ? 'bg-white shadow-sm text-slate-800 font-bold' : 'text-slate-500'}`}
                >
                    {f}
                </button>
            ))}
        </div>
      </div>

      <div className="space-y-3">
        {filteredPosts.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
                表示する投稿がありません
            </div>
        ) : (
            filteredPosts.map(post => (
                <div 
                    key={post.id} 
                    className={`bg-white rounded-xl p-4 border transition-all ${post.status === 'posted' ? 'border-slate-100 bg-slate-50' : 'border-slate-200 shadow-sm hover:shadow-md'}`}
                >
                    <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded ${post.status === 'posted' ? 'bg-green-100 text-green-700' : 'bg-brand-50 text-brand-600'}`}>
                                {post.date}
                            </span>
                        </div>
                        <div className="flex gap-1">
                            <button 
                                onClick={() => {
                                    const text = encodeURIComponent(post.content);
                                    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
                                }}
                                className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-brand-500 transition-colors" 
                                title="Post to X"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                             <button onClick={() => onToggleStatus(post.id)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-green-600 transition-colors" title="Toggle Status">
                                {post.status === 'posted' ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Circle className="w-4 h-4" />}
                            </button>
                            <button onClick={() => startEditing(post)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-brand-600 transition-colors" title="Edit">
                                <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => onDelete(post.id)} className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition-colors" title="Delete">
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {editingId === post.id ? (
                        <div className="mt-2">
                            <textarea 
                                value={editContent}
                                onChange={(e) => setEditContent(e.target.value)}
                                className="w-full p-2 border rounded-lg text-sm focus:ring-2 focus:ring-brand-500 outline-none"
                                rows={3}
                            />
                            <div className="flex justify-end gap-2 mt-2">
                                <button onClick={() => setEditingId(null)} className="text-xs text-slate-500 px-3 py-1">キャンセル</button>
                                <button onClick={() => saveEditing(post.id)} className="text-xs bg-brand-500 text-white px-3 py-1 rounded-md">保存</button>
                            </div>
                        </div>
                    ) : (
                        <p className={`text-sm leading-relaxed whitespace-pre-wrap ${post.status === 'posted' ? 'text-slate-400' : 'text-slate-700'}`}>
                            {post.content}
                        </p>
                    )}
                </div>
            ))
        )}
      </div>
    </div>
  );
};
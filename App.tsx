import React, { useState, useEffect } from 'react';
import { Post, ViewState } from './types';
import { Dashboard } from './components/Dashboard';
import { PostLibrary } from './components/PostLibrary';
import { Generator } from './components/Generator';
import { Home, List, PlusCircle, ExternalLink } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [posts, setPosts] = useState<Post[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('xflow-posts');
    if (saved) {
      try {
        setPosts(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved posts");
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('xflow-posts', JSON.stringify(posts));
  }, [posts]);

  const addPosts = (newPosts: Post[]) => {
    setPosts(prev => [...prev, ...newPosts]);
  };

  const markPosted = (id: string) => {
    setPosts(prev => prev.map(p => 
      p.id === id ? { ...p, status: 'posted' } : p
    ));
  };

  const deletePost = (id: string) => {
    if(window.confirm('この投稿を削除しますか？')) {
        setPosts(prev => prev.filter(p => p.id !== id));
    }
  };

  const toggleStatus = (id: string) => {
    setPosts(prev => prev.map(p => 
        p.id === id ? { ...p, status: p.status === 'draft' ? 'posted' : 'draft' } : p
      ));
  }

  const updatePost = (id: string, content: string) => {
    setPosts(prev => prev.map(p => 
        p.id === id ? { ...p, content } : p
      ));
  }

  return (
    <div className="min-h-screen flex flex-col max-w-2xl mx-auto bg-slate-50 border-x border-slate-200 shadow-2xl">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <span className="text-brand-500 text-2xl">𝕏</span>-Flow
        </h1>
        <div className="flex items-center gap-3">
             <a 
                href="https://x.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="p-2 bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200 hover:text-brand-500 transition-colors"
                title="Open X"
             >
                <ExternalLink className="w-4 h-4" />
             </a>
            <div className="text-xs font-medium text-slate-400">
                {view === 'dashboard' ? 'Home' : view === 'library' ? 'Library' : 'Create'}
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        {view === 'dashboard' && (
          <Dashboard 
            posts={posts} 
            onMarkPosted={markPosted} 
            onNavigate={setView}
          />
        )}
        {view === 'library' && (
          <PostLibrary 
            posts={posts} 
            onDelete={deletePost}
            onToggleStatus={toggleStatus}
            onUpdate={updatePost}
          />
        )}
        {view === 'generator' && (
          <Generator 
            onAddPosts={addPosts} 
            onNavigate={setView}
          />
        )}
      </main>

      {/* Mobile Navigation */}
      <nav className="sticky bottom-0 bg-white border-t border-slate-200 pb-safe pt-2 px-6">
        <div className="flex justify-around items-center h-16">
            <button 
                onClick={() => setView('dashboard')}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${view === 'dashboard' ? 'text-brand-600 bg-brand-50 w-20' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <Home className="w-6 h-6" />
                <span className="text-[10px] font-bold">Today</span>
            </button>
            <button 
                onClick={() => setView('generator')}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${view === 'generator' ? 'text-brand-600 bg-brand-50 w-20' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <PlusCircle className="w-6 h-6" />
                <span className="text-[10px] font-bold">Add</span>
            </button>
            <button 
                onClick={() => setView('library')}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${view === 'library' ? 'text-brand-600 bg-brand-50 w-20' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <List className="w-6 h-6" />
                <span className="text-[10px] font-bold">List</span>
            </button>
        </div>
      </nav>
      
      {/* Safe Area Spacer for iOS Home Indicator */}
      <div className="h-6 bg-white"></div>
    </div>
  );
};

export default App;
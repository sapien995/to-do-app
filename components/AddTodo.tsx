import React, { useState } from 'react';
import { Plus, Sparkles } from 'lucide-react';

interface AddTodoProps {
  onAdd: (title: string) => void;
  isAdding?: boolean;
}

export const AddTodo: React.FC<AddTodoProps> = ({ onAdd, isAdding }) => {
  const [title, setTitle] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title.trim());
      setTitle('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative mb-6 group">
      <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
        {isAdding ? (
            <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        ) : (
            <Plus className="text-slate-400 group-focus-within:text-primary transition-colors" size={24} />
        )}
      </div>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Add a new task..."
        className="w-full pl-12 pr-12 py-4 bg-white rounded-xl shadow-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg placeholder:text-slate-400"
        disabled={isAdding}
      />
      <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
        <span className="text-xs text-slate-300 border border-slate-200 rounded px-1.5 py-0.5 hidden sm:block">
           Enter
        </span>
      </div>
    </form>
  );
};
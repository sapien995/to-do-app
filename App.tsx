import React, { useState, useEffect, useCallback } from 'react';
import { Todo, TodoFilter } from './types';
import { TodoItem } from './components/TodoItem';
import { AddTodo } from './components/AddTodo';
import { generateSubtasks, suggestCategory } from './services/geminiService';
import { LayoutList, Calendar, CheckCircle2, Sparkles, Filter } from 'lucide-react';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('smart-todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [filter, setFilter] = useState<TodoFilter>('all');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    localStorage.setItem('smart-todos', JSON.stringify(todos));
  }, [todos]);

  const handleAddTodo = async (title: string) => {
    setIsAdding(true);
    try {
      // Optimistically add todo first with default category
      const newTodoId = Date.now().toString();
      const newTodo: Todo = {
        id: newTodoId,
        title,
        completed: false,
        createdAt: Date.now(),
        category: 'other', // Default
        subtasks: []
      };

      // Set initial state
      setTodos(prev => [newTodo, ...prev]);

      // Fetch AI category in background
      const category = await suggestCategory(title) as any;
      
      // Update with real category
      setTodos(prev => prev.map(t => 
        t.id === newTodoId ? { ...t, category } : t
      ));
      
    } catch (error) {
      console.error("Failed to add todo", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggle = (id: string) => {
    setTodos(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const handleDelete = (id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleToggleSubtask = (todoId: string, subtaskId: string) => {
    setTodos(prev => prev.map(t => {
      if (t.id !== todoId) return t;
      return {
        ...t,
        subtasks: t.subtasks.map(s => 
          s.id === subtaskId ? { ...s, completed: !s.completed } : s
        )
      };
    }));
  };

  const handleGenerateSubtasks = useCallback(async (id: string, title: string) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, isAiGenerating: true } : t));

    try {
      const subtaskTitles = await generateSubtasks(title);
      const newSubtasks = subtaskTitles.map((st, index) => ({
        id: `${id}-sub-${index}`,
        title: st,
        completed: false
      }));

      setTodos(prev => prev.map(t => 
        t.id === id ? { ...t, subtasks: newSubtasks, isAiGenerating: false } : t
      ));
    } catch (error) {
       setTodos(prev => prev.map(t => t.id === id ? { ...t, isAiGenerating: false } : t));
    }
  }, []);

  const filteredTodos = todos.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const pendingCount = todos.filter(t => !t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
                <CheckCircle2 size={20} strokeWidth={3} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">SmartTask</h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-slate-500">
             <span>{pendingCount} Pending</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-800 mb-2">Hello! 👋</h2>
            <p className="text-slate-500">What's on your mind today? Let AI help you organize.</p>
        </div>

        <AddTodo onAdd={handleAddTodo} isAdding={isAdding} />

        {/* Filters */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
            {[
                { id: 'all', label: 'All Tasks' },
                { id: 'active', label: 'Active' },
                { id: 'completed', label: 'Completed' }
            ].map(f => (
                <button
                    key={f.id}
                    onClick={() => setFilter(f.id as TodoFilter)}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                        filter === f.id 
                            ? 'bg-slate-900 text-white' 
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    {f.label}
                </button>
            ))}
        </div>

        {/* Todo List */}
        <div className="space-y-1">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 mb-4">
                    <Sparkles className="text-slate-400" size={32} />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-1">No tasks found</h3>
                <p className="text-slate-500 max-w-xs mx-auto">
                    {filter === 'completed' 
                        ? "You haven't completed any tasks yet. Get to work!" 
                        : "Your list is empty. Add a new task above to get started."}
                </p>
            </div>
          ) : (
            filteredTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onGenerateSubtasks={handleGenerateSubtasks}
                onToggleSubtask={handleToggleSubtask}
              />
            ))
          )}
        </div>
      </main>
      
      {/* Usage Hint */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur text-white px-4 py-2 rounded-full text-xs shadow-lg pointer-events-none">
         Tip: Click the <Sparkles size={12} className="inline mx-0.5" /> icon to breakdown complex tasks
      </div>
    </div>
  );
};

export default App;
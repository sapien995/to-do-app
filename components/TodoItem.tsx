import React from 'react';
import { Todo, SubTask, CategoryColor } from '../types';
import { Check, Trash2, Sparkles, ChevronDown, ChevronUp, GripVertical } from 'lucide-react';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onGenerateSubtasks: (id: string, title: string) => void;
  onToggleSubtask: (todoId: string, subtaskId: string) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onGenerateSubtasks,
  onToggleSubtask,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleAiClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (todo.subtasks.length === 0) {
      setIsExpanded(true);
      onGenerateSubtasks(todo.id, todo.title);
    } else {
      setIsExpanded(!isExpanded);
    }
  };

  const completedSubtasks = todo.subtasks.filter(t => t.completed).length;
  const totalSubtasks = todo.subtasks.length;
  const progress = totalSubtasks === 0 ? 0 : (completedSubtasks / totalSubtasks) * 100;

  return (
    <div className={`group bg-white rounded-xl shadow-sm border border-slate-100 mb-3 transition-all duration-200 hover:shadow-md ${todo.completed ? 'opacity-70' : ''}`}>
      <div className="p-4 flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(todo.id)}
          className={`flex-shrink-0 w-6 h-6 mt-0.5 rounded-full border-2 flex items-center justify-center transition-colors ${
            todo.completed
              ? 'bg-primary border-primary text-white'
              : 'border-slate-300 hover:border-primary text-transparent'
          }`}
        >
          <Check size={14} strokeWidth={3} />
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium uppercase tracking-wider ${CategoryColor[todo.category]}`}>
              {todo.category}
            </span>
            {todo.isAiGenerating && (
                <span className="text-xs text-indigo-500 animate-pulse flex items-center gap-1">
                    <Sparkles size={10} /> Generating...
                </span>
            )}
          </div>
          
          <h3 
            className={`text-base font-medium text-slate-800 break-words ${todo.completed ? 'line-through text-slate-400' : ''}`}
          >
            {todo.title}
          </h3>

          {/* Progress Bar (if subtasks exist) */}
          {totalSubtasks > 0 && (
             <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <span className="text-xs text-slate-500">{completedSubtasks}/{totalSubtasks}</span>
             </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
            <button
                onClick={handleAiClick}
                className={`p-2 rounded-lg transition-colors ${
                    (totalSubtasks > 0 || isExpanded) ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400 hover:text-indigo-500 hover:bg-indigo-50'
                }`}
                title="AI Assistant / Subtasks"
                disabled={todo.isAiGenerating}
            >
                {todo.isAiGenerating ? (
                    <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                ) : totalSubtasks > 0 ? (
                    isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />
                ) : (
                    <Sparkles size={18} />
                )}
            </button>
            <button
                onClick={() => onDelete(todo.id)}
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                title="Delete"
            >
                <Trash2 size={18} />
            </button>
        </div>
      </div>

      {/* Subtasks Section */}
      {isExpanded && totalSubtasks > 0 && (
        <div className="px-4 pb-4 pt-0 pl-12 space-y-2 animate-in slide-in-from-top-2 fade-in duration-200">
            {todo.subtasks.map(sub => (
                <div key={sub.id} className="flex items-center gap-3 text-sm group/sub">
                    <button
                        onClick={() => onToggleSubtask(todo.id, sub.id)}
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            sub.completed 
                                ? 'bg-indigo-500 border-indigo-500 text-white' 
                                : 'border-slate-300 hover:border-indigo-400'
                        }`}
                    >
                        {sub.completed && <Check size={10} />}
                    </button>
                    <span className={`text-slate-600 ${sub.completed ? 'line-through text-slate-400' : ''}`}>
                        {sub.title}
                    </span>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};
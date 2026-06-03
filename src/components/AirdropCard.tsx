import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp, GripVertical, Plus, Check, MessageSquare, X } from 'lucide-react';
import type { AirdropProject, ChecklistItem } from '../types';

interface AirdropCardProps {
  project: AirdropProject;
  onUpdate: (project: AirdropProject) => void;
  onDelete: (id: string) => void;
  onResearch: (projectName: string, chain: string) => void;
}

export function AirdropCard({ project, onUpdate, onDelete, onResearch }: AirdropCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [todoText, setTodoText] = useState('');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: project.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const addTodo = () => {
    const text = todoText.trim();
    if (!text) return;
    const item: ChecklistItem = { id: crypto.randomUUID(), text, done: false };
    onUpdate({ ...project, checklist: [...project.checklist, item] });
    setTodoText('');
  };

  const toggleTodo = (id: string) => {
    onUpdate({
      ...project,
      checklist: project.checklist.map(c => (c.id === id ? { ...c, done: !c.done } : c)),
    });
  };

  const removeTodo = (id: string) => {
    onUpdate({ ...project, checklist: project.checklist.filter(c => c.id !== id) });
  };

  const saveNotes = () => {
    onUpdate({ ...project, notes: noteText });
  };

  const categoryColors: Record<string, string> = {
    DeFi: 'bg-blue-500/20 text-blue-400',
    L2: 'bg-purple-500/20 text-purple-400',
    NFT: 'bg-pink-500/20 text-pink-400',
    GameFi: 'bg-orange-500/20 text-orange-400',
    Infra: 'bg-emerald-500/20 text-emerald-400',
  };

  return (
    <div ref={setNodeRef} style={style} className="bg-[#16161A] border border-[#1f1f22] rounded-xl mb-2 group">
      <div className="flex items-start gap-2 p-3">
        <button {...attributes} {...listeners} className="mt-0.5 text-gray-600 hover:text-gray-400 cursor-grab active:cursor-grabbing">
          <GripVertical size={14} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-semibold text-gray-200 truncate">{project.projectName}</h3>
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${categoryColors[project.category] || 'bg-gray-500/20 text-gray-400'}`}>
              {project.category}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{project.chain}</span>
            {project.estimatedValue && (
              <span className="text-[#3B82F6]">{project.estimatedValue}</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onResearch(project.projectName, project.chain)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-[#3B82F6] hover:bg-[#3B82F6]/10 transition-colors"
            title="Research with AI"
          >
            <MessageSquare size={13} />
          </button>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-300 transition-colors"
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[#1f1f22] px-3 pb-3 pt-2 space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Notes</span>
              {noteText && (
                <button onClick={saveNotes} className="text-[10px] text-[#3B82F6] hover:underline">Save</button>
              )}
            </div>
            <textarea
              value={noteText || project.notes}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Add notes..."
              rows={2}
              className="w-full bg-[#0D0D0F] border border-[#1f1f22] rounded-lg px-3 py-2 text-xs text-gray-300 placeholder-gray-600 outline-none resize-none focus:border-[#3B82F6] transition-colors"
            />
          </div>

          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5 block">Checklist</span>
            <div className="space-y-1">
              {project.checklist.map(item => (
                <div key={item.id} className="flex items-center gap-2 group/item">
                  <button
                    onClick={() => toggleTodo(item.id)}
                    className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                      item.done ? 'bg-[#3B82F6] border-[#3B82F6]' : 'border-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {item.done && <Check size={9} strokeWidth={3} />}
                  </button>
                  <span className={`flex-1 text-xs ${item.done ? 'line-through text-gray-600' : 'text-gray-300'}`}>
                    {item.text}
                  </span>
                  <button onClick={() => removeTodo(item.id)} className="opacity-0 group-hover/item:opacity-100 text-gray-600 hover:text-red-400 transition-all">
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-1.5 mt-1.5">
              <input
                value={todoText}
                onChange={e => setTodoText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addTodo(); }}
                placeholder="Add task..."
                className="flex-1 bg-[#0D0D0F] border border-[#1f1f22] rounded-lg px-2.5 py-1.5 text-xs text-gray-300 placeholder-gray-600 outline-none focus:border-[#3B82F6]"
              />
              <button onClick={addTodo} className="p-1.5 rounded-lg text-gray-500 hover:text-[#3B82F6] transition-colors">
                <Plus size={14} />
              </button>
            </div>
          </div>

          <button
            onClick={() => onDelete(project.id)}
            className="text-[11px] text-gray-600 hover:text-red-400 transition-colors"
          >
            Delete project
          </button>
        </div>
      )}
    </div>
  );
}

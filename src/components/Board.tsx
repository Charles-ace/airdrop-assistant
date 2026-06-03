import { useState, useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { AirdropCard } from './AirdropCard';
import type { AirdropProject, ColumnId, AirdropCategory } from '../types';
import { COLUMNS, CATEGORIES } from '../types';

interface ColumnContainerProps {
  col: (typeof COLUMNS)[number];
  projects: AirdropProject[];
  onUpdate: (p: AirdropProject) => void;
  onDelete: (id: string) => void;
  onResearch: (name: string, chain: string) => void;
}

function ColumnContainer({ col, projects, onUpdate, onDelete, onResearch }: ColumnContainerProps) {
  const { setNodeRef, isOver } = useDroppable({ id: col.id });

  return (
    <div
      ref={setNodeRef}
      className={`bg-[#0D0D0F] rounded-xl border min-w-[260px] flex-1 flex flex-col transition-colors ${
        isOver ? 'border-[#3B82F6]/50' : 'border-[#1f1f22]'
      }`}
    >
      <div className="px-3 py-2.5 border-b border-[#1f1f22]">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            {col.title}
          </span>
          <span className="text-[11px] text-gray-600 bg-[#16161A] px-1.5 py-0.5 rounded">
            {projects.length}
          </span>
        </div>
      </div>
      <div className="flex-1 p-2 space-y-2 min-h-[120px] overflow-y-auto">
        <SortableContext items={projects.map(p => p.id)} strategy={verticalListSortingStrategy}>
          {projects.map(project => (
            <AirdropCard
              key={project.id}
              project={project}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onResearch={onResearch}
            />
          ))}
        </SortableContext>
        {projects.length === 0 && (
          <div className="text-center py-8 text-xs text-gray-600">Drop cards here</div>
        )}
      </div>
    </div>
  );
}

export function Board({ onResearch }: { onResearch: (name: string, chain: string) => void }) {
  const [projects, setProjects] = useLocalStorage<AirdropProject[]>('airdrop-projects', []);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ projectName: '', chain: '', category: 'DeFi' as AirdropCategory, estimatedValue: '' });
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const findColumn = (id: string): ColumnId => {
    const col = COLUMNS.find(c => c.id === id);
    if (col) return col.id;
    const p = projects.find(pr => pr.id === id);
    return p?.column ?? 'researching';
  };

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const activeId = active.id as string;
    const overId = over.id as string;
    const targetColumn = findColumn(overId);
    const activeCol = findColumn(activeId);

    if (activeCol === targetColumn) {
      return; // same column, skip reorder for now
    }

    setProjects(prev =>
      prev.map(p => (p.id === activeId ? { ...p, column: targetColumn } : p)),
    );
  }, [projects, setProjects]);

  const addProject = () => {
    if (!form.projectName.trim() || !form.chain.trim()) return;
    const project: AirdropProject = {
      id: crypto.randomUUID(),
      projectName: form.projectName.trim(),
      chain: form.chain.trim(),
      category: form.category,
      estimatedValue: form.estimatedValue.trim(),
      notes: '',
      checklist: [],
      column: 'researching',
      createdAt: Date.now(),
    };
    setProjects(prev => [...prev, project]);
    setForm({ projectName: '', chain: '', category: 'DeFi', estimatedValue: '' });
    setShowForm(false);
  };

  const updateProject = (updated: AirdropProject) => {
    setProjects(prev => prev.map(p => (p.id === updated.id ? updated : p)));
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const handleResearch = (name: string, chain: string) => {
    onResearch(name, chain);
  };

  const activeProject = activeId ? projects.find(p => p.id === activeId) : null;

  return (
    <div className="flex flex-col h-full">
      <div className="h-14 flex items-center justify-between px-5 border-b border-[#1f1f22] shrink-0">
        <span className="text-sm font-semibold text-gray-200">Airdrop Tracker</span>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 text-xs bg-[#3B82F6] text-white px-3 py-1.5 rounded-lg hover:bg-[#2563eb] transition-colors"
        >
          <Plus size={14} /> Add Project
        </button>
      </div>

      {showForm && (
        <div className="border-b border-[#1f1f22] bg-[#16161A]">
          <div className="flex flex-wrap gap-3 p-4">
            <input
              value={form.projectName}
              onChange={e => setForm(f => ({ ...f, projectName: e.target.value }))}
              placeholder="Project name*"
              className="bg-[#0D0D0F] border border-[#2a2a2e] rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 outline-none focus:border-[#3B82F6] w-44"
            />
            <input
              value={form.chain}
              onChange={e => setForm(f => ({ ...f, chain: e.target.value }))}
              placeholder="Chain (e.g. Ethereum)*"
              className="bg-[#0D0D0F] border border-[#2a2a2e] rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 outline-none focus:border-[#3B82F6] w-40"
            />
            <select
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value as AirdropCategory }))}
              className="bg-[#0D0D0F] border border-[#2a2a2e] rounded-lg px-3 py-2 text-xs text-gray-200 outline-none focus:border-[#3B82F6] w-28"
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input
              value={form.estimatedValue}
              onChange={e => setForm(f => ({ ...f, estimatedValue: e.target.value }))}
              placeholder="Est. value (optional)"
              className="bg-[#0D0D0F] border border-[#2a2a2e] rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 outline-none focus:border-[#3B82F6] w-36"
            />
            <button
              onClick={addProject}
              disabled={!form.projectName.trim() || !form.chain.trim()}
              className="bg-[#3B82F6] text-white rounded-lg px-4 text-xs font-medium hover:bg-[#2563eb] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Add
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-x-auto p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-4 min-h-full" style={{ minWidth: 900 }}>
            {COLUMNS.map(col => (
              <ColumnContainer
                key={col.id}
                col={col}
                projects={projects.filter(p => p.column === col.id)}
                onUpdate={updateProject}
                onDelete={deleteProject}
                onResearch={handleResearch}
              />
            ))}
          </div>

          <DragOverlay>
            {activeProject && (
              <div className="bg-[#16161A] border border-[#3B82F6] rounded-xl p-3 shadow-xl shadow-[#3B82F6]/10">
                <div className="text-sm font-semibold text-gray-200">{activeProject.projectName}</div>
                <div className="text-xs text-gray-500">{activeProject.chain}</div>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}

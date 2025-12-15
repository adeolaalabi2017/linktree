'use client';

import { useState, useEffect } from 'react';
import { FaCog, FaTimes, FaPlus, FaEdit, FaTrash, FaEye, FaEyeSlash, FaUpload, FaDownload, FaSave } from 'react-icons/fa';
import { Link, links as defaultLinks, categories } from '../data/links';
import { settingsManager } from '../data/settings';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onLinksUpdate?: (links: Link[]) => void;
}

function SortableLinkItem({ link, onEdit, onDelete, onToggleVisibility }: {
  link: Link;
  onEdit: () => void;
  onDelete: () => void;
  onToggleVisibility: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: link.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isVisible = link.visible !== false;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      >
        ⋮⋮
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="font-semibold text-gray-900 dark:text-white">{link.title}</h4>
          {link.visible === false && (
            <span className="text-xs text-gray-400 dark:text-gray-500">(Hidden)</span>
          )}
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{link.description}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleVisibility}
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          aria-label={isVisible ? 'Hide link' : 'Show link'}
        >
          {isVisible ? <FaEye size={16} /> : <FaEyeSlash size={16} />}
        </button>
        <button
          onClick={onEdit}
          className="p-2 text-blue-600 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
          aria-label="Edit link"
        >
          <FaEdit size={16} />
        </button>
        <button
          onClick={onDelete}
          className="p-2 text-red-600 hover:text-red-700 dark:hover:text-red-400 transition-colors"
          aria-label="Delete link"
        >
          <FaTrash size={16} />
        </button>
      </div>
    </div>
  );
}

export function AdminPanel({ isOpen, onClose, onLinksUpdate }: AdminPanelProps) {
  const [links, setLinks] = useState<Link[]>([]);
  const [editingLink, setEditingLink] = useState<Link | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'links' | 'profile' | 'settings'>('links');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (isOpen) {
      const savedLinks = settingsManager.getLinks();
      setLinks(savedLinks.length > 0 ? savedLinks : defaultLinks);
    }
  }, [isOpen]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setLinks((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        const newLinks = arrayMove(items, oldIndex, newIndex);
        settingsManager.saveLinks(newLinks);
        onLinksUpdate?.(newLinks);
        return newLinks;
      });
    }
  };

  const handleSave = () => {
    settingsManager.saveLinks(links);
    onLinksUpdate?.(links);
    setIsAdding(false);
    setEditingLink(null);
  };

  const handleAdd = () => {
    const newLink: Link = {
      id: `link-${Date.now()}`,
      title: 'New Link',
      url: '#',
      icon: 'FaLink',
      description: 'Link description',
      category: 'connect',
      visible: true,
    };
    setLinks([...links, newLink]);
    setEditingLink(newLink);
    setIsAdding(true);
  };

  const handleEdit = (link: Link) => {
    setEditingLink(link);
    setIsAdding(false);
  };

  const handleDelete = (linkId: string) => {
    if (confirm('Are you sure you want to delete this link?')) {
      const newLinks = links.filter((l) => l.id !== linkId);
      setLinks(newLinks);
      settingsManager.saveLinks(newLinks);
      onLinksUpdate?.(newLinks);
    }
  };

  const handleToggleVisibility = (linkId: string) => {
    const newLinks = links.map((l) =>
      l.id === linkId ? { ...l, visible: l.visible !== false ? false : true } : l
    );
    setLinks(newLinks);
    settingsManager.saveLinks(newLinks);
    onLinksUpdate?.(newLinks);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(links, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'links-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        if (Array.isArray(imported)) {
          setLinks(imported);
          settingsManager.saveLinks(imported);
          onLinksUpdate?.(imported);
        }
      } catch (error) {
        alert('Failed to import links. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <span className="text-blue-600 dark:text-blue-400">
              <FaCog size={24} />
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
              Admin Panel
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 active:scale-95 transition-all"
            aria-label="Close"
          >
            <FaTimes size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-700">
          {(['links', 'profile', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Links Tab */}
        {activeTab === 'links' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Manage Links</h3>
              <div className="flex gap-2">
                <label className="flex items-center gap-2 px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer">
                  <FaUpload size={14} />
                  Import
                  <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                </label>
                <button
                  onClick={handleExport}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FaDownload size={14} />
                  Export
                </button>
                <button
                  onClick={handleAdd}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <FaPlus size={14} />
                  Add Link
                </button>
              </div>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={links.map((l) => l.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-2">
                  {links.map((link) => (
                    <SortableLinkItem
                      key={link.id}
                      link={link}
                      onEdit={() => handleEdit(link)}
                      onDelete={() => handleDelete(link.id)}
                      onToggleVisibility={() => handleToggleVisibility(link.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Profile Settings</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Profile customization coming soon...
            </p>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Settings</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Additional settings coming soon...
            </p>
          </div>
        )}

        {/* Edit/Add Link Modal */}
        {editingLink && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
              <h3 className="text-lg font-semibold mb-4">{isAdding ? 'Add Link' : 'Edit Link'}</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Title</label>
                  <input
                    type="text"
                    value={editingLink.title}
                    onChange={(e) => setEditingLink({ ...editingLink, title: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">URL</label>
                  <input
                    type="url"
                    value={editingLink.url}
                    onChange={(e) => setEditingLink({ ...editingLink, url: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <input
                    type="text"
                    value={editingLink.description}
                    onChange={(e) => setEditingLink({ ...editingLink, description: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const newLinks = isAdding
                        ? [...links.filter((l) => l.id !== editingLink.id), editingLink]
                        : links.map((l) => (l.id === editingLink.id ? editingLink : l));
                      setLinks(newLinks);
                      settingsManager.saveLinks(newLinks);
                      onLinksUpdate?.(newLinks);
                      setEditingLink(null);
                      setIsAdding(false);
                    }}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <FaSave className="inline mr-2" />
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingLink(null);
                      setIsAdding(false);
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


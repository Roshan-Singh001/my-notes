"use client"
import { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Save, X, Search, StickyNote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LightPillar} from '@/components/LightPillar.jsx'

export default function Home() {
  const [notes, setNotes] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ title: '', content: '' });

  // Load notes on mount
  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const result = await fetch('/api/fetch').then(res=>res.json());
      setNotes(result.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Error loading notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    if (!formData.title.trim() || !formData.content.trim()) return;

    const newNote = {
      id: Date.now().toString(),
      title: formData.title,
      content: formData.content,
      createdAt: Date.now(),
    };

    try {
      await fetch('/api/create',{
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newNote),
      })
      setNotes([newNote, ...notes]);
      setFormData({ title: '', content: '' });
      setIsCreating(false);
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

  const updateNote = async () => {
    if (!formData.title.trim() || !formData.content.trim()) return;

    const updatedNote = {
      ...notes.find(n => n.id === editingId),
      title: formData.title,
      content: formData.content,
    };

    try {
      await window.Storage.set(`note:${editingId}`, JSON.stringify(updatedNote));
      setNotes(notes.map(n => n.id === editingId ? updatedNote : n));
      setFormData({ title: '', content: '' });
      setEditingId(null);
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  const deleteNote = async (id) => {
    try {
      await fetch('/api/delete',{
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      })
      setNotes(notes.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const startEdit = (note) => {
    setEditingId(note.id);
    setFormData({ title: note.title, content: note.content });
    setIsCreating(false);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setIsCreating(false);
    setFormData({ title: '', content: '' });
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="text-white text-xl">Loading notes...</div>
    );
  }
  return (
    <>
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div>
                  <h1 className="sm:text-4xl text-2xl font-bold text-white ">MyNotes</h1>
                  
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={isCreating || editingId}
                onClick={() => {
                  setIsCreating(true);
                  setEditingId(null);
                  setFormData({ title: '', content: '' });
                }}
                className="disabled:opacity-60 cursor-pointer bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 font-semibold shadow-lg"
              >
                <Plus className="w-5 h-5" />
                New Note
              </motion.button>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-5 h-5 text-purple-300" />
              <input
                type="text"
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/10 backdrop-blur-sm border border-purple-300/30 rounded-xl pl-12 pr-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </motion.div>

          {/* Create/Edit Form */}
          <AnimatePresence>
            {(isCreating || editingId) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 overflow-hidden"
              >
                <div className="bg-white/10 backdrop-blur-md border border-purple-300/30 rounded-2xl p-6 shadow-xl">
                  <h2 className="text-2xl font-bold text-white mb-4">
                    {editingId ? 'Edit Note' : 'Create New Note'}
                  </h2>
                  <input
                    type="text"
                    placeholder="Note title..."
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-white/10 border border-purple-300/30 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 mb-4"
                  />
                  <textarea
                    placeholder="Note content..."
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    rows={6}
                    className="w-full bg-white/10 border border-purple-300/30 rounded-xl px-4 py-3 text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 mb-4 resize-none"
                  />
                  <div className="flex gap-3">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={editingId ? updateNote : createNote}
                      className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-2 rounded-xl flex items-center gap-2 font-semibold"
                    >
                      <Save className="w-4 h-4" />
                      {editingId ? 'Update' : 'Create'}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={cancelEdit}
                      className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-xl flex items-center gap-2 font-semibold"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Notes Grid */}
          {filteredNotes.length === 0 && !isCreating ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <StickyNote className="w-16 h-16 text-purple-300 mx-auto mb-4" />
              <p className="text-purple-200 text-xl">
                {searchQuery ? 'No notes found' : 'No notes yet. Create your first note!'}
              </p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white/10 backdrop-blur-md border border-purple-300/30 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-bold text-white flex-1 wrap-break-word">
                        {note.title}
                      </h3>
                      <div className="flex gap-2 ml-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => startEdit(note)}
                          className="bg-purple-500/50 hover:bg-purple-500 p-2 rounded-lg"
                        >
                          <Edit2 className="w-4 h-4 text-white" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => deleteNote(note.id)}
                          className="bg-red-500/50 hover:bg-red-500 p-2 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4 text-white" />
                        </motion.button>
                      </div>
                    </div>
                    <p className="text-purple-100 mb-4 whitespace-pre-wrap wrap-break-word">
                      {note.content}
                    </p>
                    <p className="text-purple-300 text-sm">
                      {new Date(note.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>


    </>
  );
}

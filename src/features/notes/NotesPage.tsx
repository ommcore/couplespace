import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/db';
import { Note } from '../../types';
import { GlassCard } from '../../components/GlassCard';
import { 
  Folder, Pin, Archive, Trash2, Edit3, Eye, Search, 
  Plus, ChevronRight, CornerDownRight, Tag, BookOpen, AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export const NotesPage: React.FC = () => {
  const { user } = useAuth();
  
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [search, setSearch] = useState('');
  const [activeFolder, setActiveFolder] = useState<string>('All');
  const [isEditing, setIsEditing] = useState(true); // Edit vs Preview
  const [typingPartner, setTypingPartner] = useState<string | null>(null);

  // Form states for active note
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [noteFolder, setNoteFolder] = useState('General');
  const [noteColor, setNoteColor] = useState('#6366F1');

  const typingTimeoutRef = useRef<any>(null);
  const saveTimeoutRef = useRef<any>(null);

  const colors = [
    { value: '#6366F1', label: 'Indigo' },
    { value: '#3B82F6', label: 'Blue' },
    { value: '#06B6D4', label: 'Cyan' },
    { value: '#EC4899', label: 'Rose' },
    { value: '#10B981', label: 'Green' },
    { value: '#F59E0B', label: 'Amber' }
  ];

  const folders = ['All', 'General', 'Daily', 'Ideas', 'Plans'];

  // Hydrate notes list
  const loadNotes = () => {
    const list = dbService.getNotes();
    setNotes(list);
    
    // Select first note if none selected
    if (list.length > 0 && !selectedNote) {
      handleSelectNote(list[0]);
    }
  };

  useEffect(() => {
    loadNotes();

    // Subscribe to changes (updates list & typing indicator)
    const unsubscribe = dbService.subscribe((type, data) => {
      if (type === 'NOTES_UPDATED') {
        const updatedList = dbService.getNotes();
        setNotes(updatedList);
        
        // Update active note if changed by partner
        if (selectedNote) {
          const matched = updatedList.find(n => n.id === selectedNote.id);
          if (matched && matched.updatedBy !== user?.uid) {
            setSelectedNote(matched);
            setTitle(matched.title);
            setContent(matched.content);
            setNoteFolder(matched.folder);
            setNoteColor(matched.color);
          }
        }
      } else if (type === 'INTERACTION') {
        if (data.type === 'note_typing' && data.noteId === selectedNote?.id) {
          setTypingPartner(data.partnerName);
          
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
          typingTimeoutRef.current = setTimeout(() => {
            setTypingPartner(null);
          }, 3000);
        }
      }
    });

    return () => {
      unsubscribe();
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [selectedNote]);

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content);
    setNoteFolder(note.folder);
    setNoteColor(note.color);
  };

  // Add new blank note
  const handleAddNote = () => {
    const newNote = dbService.saveNote({
      title: 'Untitled Note',
      content: '',
      folder: 'General',
      color: '#6366F1',
      pinned: false,
      archived: false,
    });
    loadNotes();
    handleSelectNote(newNote);
    toast.success('New note created!');
  };

  // Debounced Auto Save & Typing Indicator
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);

    // 1. Broadcast typing indicator
    dbService.broadcast('INTERACTION', {
      type: 'note_typing',
      noteId: selectedNote?.id,
      partnerName: user?.displayName
    });

    // 2. Debounce Auto-save (500ms)
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      if (selectedNote) {
        dbService.saveNote({
          ...selectedNote,
          title,
          content: val,
          folder: noteFolder,
          color: noteColor,
        });
      }
    }, 500);
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTitle(val);
    
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      if (selectedNote) {
        dbService.saveNote({
          ...selectedNote,
          title: val,
          content,
          folder: noteFolder,
          color: noteColor,
        });
      }
    }, 500);
  };

  const handleFolderChange = (folder: string) => {
    setNoteFolder(folder);
    if (selectedNote) {
      dbService.saveNote({ ...selectedNote, folder, title, content, color: noteColor });
    }
  };

  const handleColorChange = (color: string) => {
    setNoteColor(color);
    if (selectedNote) {
      dbService.saveNote({ ...selectedNote, color, title, content, folder: noteFolder });
    }
  };

  const handleTogglePin = () => {
    if (!selectedNote) return;
    const updated = dbService.saveNote({
      ...selectedNote,
      pinned: !selectedNote.pinned,
      title,
      content,
      folder: noteFolder,
      color: noteColor
    });
    setSelectedNote(updated);
    toast.success(updated.pinned ? 'Note pinned!' : 'Note unpinned');
  };

  const handleToggleArchive = () => {
    if (!selectedNote) return;
    dbService.saveNote({
      ...selectedNote,
      archived: !selectedNote.archived,
      title,
      content,
      folder: noteFolder,
      color: noteColor
    });
    setSelectedNote(null);
    loadNotes();
    toast.success('Note archived!');
  };

  const handleDelete = () => {
    if (!selectedNote) return;
    dbService.deleteNote(selectedNote.id);
    setSelectedNote(null);
    loadNotes();
    toast.success('Note deleted');
  };

  // Markdown rendering simulation
  const renderMarkdown = (text: string) => {
    if (!text.trim()) return <p className="italic text-gray-500">No content. Start typing...</p>;
    
    // Quick simple regex replacement for headings, lists, bold
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-md font-bold text-white mt-4 mb-2">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-lg font-bold text-white mt-4 mb-2">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('# ')) {
        return <h2 key={idx} className="text-xl font-extrabold text-white mt-4 mb-2">{line.replace('# ', '')}</h2>;
      }
      if (line.startsWith('* ') || line.startsWith('- ')) {
        return (
          <li key={idx} className="ml-4 list-disc text-sm text-gray-300 py-0.5">
            {line.substring(2)}
          </li>
        );
      }
      // Bold matching
      let formatted = line;
      formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      
      return (
        <p key={idx} className="text-sm text-gray-300 min-h-[1.2rem] leading-relaxed" dangerouslySetInnerHTML={{ __html: formatted }} />
      );
    });
  };

  // Filter notes based on folder and search term
  const filteredNotes = notes.filter(n => {
    const matchesSearch = n.title.toLowerCase().includes(search.toLowerCase()) || 
                          n.content.toLowerCase().includes(search.toLowerCase());
    const matchesFolder = activeFolder === 'All' || n.folder === activeFolder;
    return matchesSearch && matchesFolder;
  });

  // Sort notes: pinned first, then updatedAt desc
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.updatedAt - a.updatedAt;
  });

  return (
    <div className="flex-1 flex flex-col lg:pl-72 h-screen text-white select-none relative overflow-hidden">
      
      {/* MAIN CONTAINER */}
      <div className="flex flex-1 h-full overflow-hidden">
        
        {/* SIDE PANELS (Notes lists & folders) */}
        <div className="w-80 h-full border-r border-glass-border/40 bg-background-secondary/20 flex flex-col">
          
          {/* Folders */}
          <div className="p-4 border-b border-glass-border/30">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-gray-400 tracking-widest uppercase">FOLDERS</span>
              <button onClick={handleAddNote} className="p-1 rounded bg-white/5 hover:bg-white/10 text-accent-indigo">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {folders.map(f => (
                <button
                  key={f}
                  onClick={() => setActiveFolder(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${activeFolder === f ? 'bg-accent-indigo text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                >
                  <Folder className="w-3.5 h-3.5" />
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="p-4 border-b border-glass-border/30 relative">
            <Search className="absolute left-7 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full pl-10 pr-4 py-2 bg-white/5 border border-glass-border rounded-xl focus:border-accent-indigo focus:outline-none transition-colors text-xs"
            />
          </div>

          {/* Notes list */}
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
            {sortedNotes.length > 0 ? (
              sortedNotes.map(n => (
                <div
                  key={n.id}
                  onClick={() => handleSelectNote(n)}
                  className={`p-3.5 rounded-2xl text-left border cursor-pointer transition-all flex flex-col justify-between ${selectedNote?.id === n.id ? 'bg-white/5 border-glass-border-hover' : 'border-transparent hover:bg-white/5'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-xs font-bold truncate max-w-[160px] text-white">
                      {n.title || 'Untitled Note'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {n.pinned && <Pin className="w-3 h-3 text-accent-indigo fill-accent-indigo" />}
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: n.color }} />
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-400 line-clamp-2 mt-0.5 leading-normal">
                    {n.content.replace(/[#*_-]/g, '') || 'No content...'}
                  </p>
                  <span className="text-[9px] text-gray-500 mt-2 font-mono">
                    {new Date(n.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-gray-500 gap-1.5">
                <BookOpen className="w-8 h-8 opacity-45" />
                <span className="text-xs">No notes found</span>
              </div>
            )}
          </div>
        </div>

        {/* EDITOR AREA */}
        <div className="flex-1 h-full flex flex-col bg-background-primary/25">
          {selectedNote ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-glass-border/30 flex items-center justify-between">
                <div className="flex items-center gap-3 text-left">
                  <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-white/5 border border-glass-border text-gray-400">
                    {noteFolder}
                  </span>
                  
                  {/* Typing Indicator */}
                  {typingPartner && (
                    <span className="text-[10px] text-accent-cyan font-semibold animate-pulse">
                      ✍️ {typingPartner} is typing...
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {/* Pin Toggle */}
                  <button 
                    onClick={handleTogglePin}
                    className={`p-2 rounded-lg border transition-colors ${selectedNote.pinned ? 'bg-accent-indigo/15 border-accent-indigo/35 text-accent-indigo' : 'bg-white/5 border-glass-border hover:bg-white/10 text-gray-400 hover:text-white'}`}
                  >
                    <Pin className="w-4 h-4" />
                  </button>

                  {/* Mode Selector (Edit/Preview) */}
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="px-3 py-2 rounded-lg bg-white/5 border border-glass-border hover:bg-white/10 text-xs font-semibold flex items-center gap-1.5 text-gray-300"
                  >
                    {isEditing ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                    {isEditing ? 'Preview' : 'Edit'}
                  </button>

                  {/* Archive */}
                  <button 
                    onClick={handleToggleArchive}
                    className="p-2 rounded-lg bg-white/5 border border-glass-border hover:bg-white/10 text-gray-400 hover:text-white"
                  >
                    <Archive className="w-4 h-4" />
                  </button>

                  {/* Delete */}
                  <button 
                    onClick={handleDelete}
                    className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* EDITOR BODY */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-6 text-left">
                {/* Title */}
                <input
                  type="text"
                  value={title}
                  onChange={handleTitleChange}
                  placeholder="Note Title"
                  className="font-heading font-black text-2xl md:text-3xl text-white bg-transparent border-none focus:outline-none placeholder:text-gray-600 w-full"
                />

                {/* Categories details / options */}
                <div className="flex flex-wrap items-center gap-4 bg-white/5 border border-glass-border/30 rounded-2xl p-4">
                  {/* Folder Selector */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 font-semibold flex items-center gap-1"><Folder className="w-3.5 h-3.5" /> Folder</span>
                    <select
                      value={noteFolder}
                      onChange={(e) => handleFolderChange(e.target.value)}
                      className="bg-background-secondary border border-glass-border rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                    >
                      {folders.filter(f => f !== 'All').map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>

                  {/* Color labels */}
                  <div className="flex items-center gap-2 border-l border-glass-border/40 pl-4">
                    <span className="text-xs text-gray-400 font-semibold flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> Color</span>
                    <div className="flex gap-1.5">
                      {colors.map(c => (
                        <button
                          key={c.value}
                          onClick={() => handleColorChange(c.value)}
                          className={`w-4 h-4 rounded-full border-2 transition-transform hover:scale-125 ${noteColor === c.value ? 'border-white scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: c.value }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Editor Content Area */}
                {isEditing ? (
                  <textarea
                    value={content}
                    onChange={handleContentChange}
                    placeholder="Start typing in markdown... Use # for headings, * for bullet lists, and **bold** for emphasis."
                    className="flex-1 w-full bg-transparent border-none focus:outline-none resize-none text-sm text-gray-300 leading-relaxed font-sans placeholder:text-gray-600 focus:ring-0 min-h-[300px]"
                  />
                ) : (
                  <div className="flex-1 space-y-3 font-sans pb-12">
                    {renderMarkdown(content)}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-2">
              <AlertCircle className="w-10 h-10 opacity-30 text-accent-indigo" />
              <h3 className="font-heading font-bold text-lg text-white">No Note Selected</h3>
              <p className="text-xs max-w-xs text-center leading-normal">Select a note from the left panel or click add to create a new shared note.</p>
              <button 
                onClick={handleAddNote}
                className="mt-3 px-4 py-2 bg-accent-indigo hover:bg-accent-blue rounded-xl text-xs font-semibold text-white transition-colors"
              >
                Create Note
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

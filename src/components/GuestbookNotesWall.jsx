import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { FaPaperPlane, FaPlus, FaTimes } from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';
import { getSupabaseClient, getSupabaseConfigStatus } from '../lib/supabaseApi';

const MAX_NOTE_CHARS = 100;
const DEFAULT_NOTE_COLOR = '#FEF08A';
const NOTE_ROTATIONS = [-2.5, 1.8, -1.4, 2.4, -0.8];
const POSITION_MARGIN = 8;
const DEFAULT_POSITION_RATIO = 0.04;
const DESKTOP_NOTE_SIZE = 176;
const MOBILE_NOTE_MIN_SIZE = 112;
const MOBILE_NOTE_MAX_SIZE = 160;
const MOBILE_NOTE_VIEWPORT_RATIO = 0.34;

const NOTE_COLORS = [
  { key: 'yellow', hex: '#FEF08A' },
  { key: 'pink', hex: '#FBCFE8' },
  { key: 'blue', hex: '#BFDBFE' },
  { key: 'green', hex: '#BBF7D0' },
];

const selectColumns = 'id,content,color,x_position,y_position,created_at';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const getFiniteNumber = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const isRatioPosition = (position) => position >= 0 && position <= 1;

const getPositionBounds = (containerSize, itemSize) => {
  const max = Math.max(POSITION_MARGIN, containerSize - itemSize - POSITION_MARGIN);
  return { min: POSITION_MARGIN, max };
};

const toPixelPosition = (position, containerSize, itemSize) => {
  const { min, max } = getPositionBounds(containerSize, itemSize);
  const safePosition = getFiniteNumber(position, DEFAULT_POSITION_RATIO);

  if (isRatioPosition(safePosition)) {
    return clamp(min + safePosition * (max - min), min, max);
  }

  return clamp(safePosition, min, max);
};

const toStoredPosition = (pixelPosition, containerSize, itemSize) => {
  const { min, max } = getPositionBounds(containerSize, itemSize);
  const range = max - min;
  const constrainedPosition = clamp(pixelPosition, min, max);

  if (range <= 0) return 0;

  return Number(((constrainedPosition - min) / range).toFixed(6));
};

const getResponsiveNoteSize = () => {
  if (typeof window === 'undefined' || window.matchMedia('(min-width: 640px)').matches) {
    return DESKTOP_NOTE_SIZE;
  }

  return clamp(
    window.innerWidth * MOBILE_NOTE_VIEWPORT_RATIO,
    MOBILE_NOTE_MIN_SIZE,
    MOBILE_NOTE_MAX_SIZE
  );
};

const normalizeNote = (note) => ({
  id: note.id,
  content: note.content || '',
  color: NOTE_COLORS.some((item) => item.hex === note.color) ? note.color : DEFAULT_NOTE_COLOR,
  x_position: getFiniteNumber(note.x_position, DEFAULT_POSITION_RATIO),
  y_position: getFiniteNumber(note.y_position, DEFAULT_POSITION_RATIO),
  created_at: note.created_at,
});

const upsertNote = (notes, incomingNote) => {
  const normalized = normalizeNote(incomingNote);
  const exists = notes.some((note) => note.id === normalized.id);
  const nextNotes = exists
    ? notes.map((note) => (note.id === normalized.id ? normalized : note))
    : [...notes, normalized];

  return nextNotes.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
};

const StickyNote = ({ note, index, wallRef, onMove }) => {
  const noteRef = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotation = NOTE_ROTATIONS[index % NOTE_ROTATIONS.length];

  useLayoutEffect(() => {
    const fitNoteToWall = () => {
      const wall = wallRef.current;
      const target = noteRef.current;

      if (!wall || !target) return;

      const wallRect = wall.getBoundingClientRect();
      const noteWidth = target.offsetWidth || target.getBoundingClientRect().width;
      const noteHeight = target.offsetHeight || target.getBoundingClientRect().height;
      const nextX = toPixelPosition(note.x_position, wallRect.width, noteWidth);
      const nextY = toPixelPosition(note.y_position, wallRect.height, noteHeight);

      x.set(nextX);
      y.set(nextY);
    };

    fitNoteToWall();
    window.addEventListener('resize', fitNoteToWall);

    return () => {
      window.removeEventListener('resize', fitNoteToWall);
    };
  }, [note.x_position, note.y_position, wallRef, x, y]);

  const handleDragEnd = () => {
    const wall = wallRef.current;
    const target = noteRef.current;

    if (!wall || !target) return;

    const wallRect = wall.getBoundingClientRect();
    const noteWidth = target.offsetWidth || target.getBoundingClientRect().width;
    const noteHeight = target.offsetHeight || target.getBoundingClientRect().height;
    const xBounds = getPositionBounds(wallRect.width, noteWidth);
    const yBounds = getPositionBounds(wallRect.height, noteHeight);
    const nextX = clamp(x.get(), xBounds.min, xBounds.max);
    const nextY = clamp(y.get(), yBounds.min, yBounds.max);

    x.set(nextX);
    y.set(nextY);
    onMove(
      note.id,
      toStoredPosition(nextX, wallRect.width, noteWidth),
      toStoredPosition(nextY, wallRect.height, noteHeight)
    );
  };

  return (
    <motion.div
      ref={noteRef}
      drag
      dragMomentum={false}
      dragConstraints={wallRef}
      initial={{ scale: 0, rotate: -6 }}
      animate={{ scale: 1, rotate: rotation }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      whileDrag={{ scale: 1.04, rotate: 0, zIndex: 30 }}
      onDragEnd={handleDragEnd}
      onDoubleClick={(event) => event.stopPropagation()}
      className="absolute left-0 top-0 z-10 h-[clamp(7rem,34vw,10rem)] w-[clamp(7rem,34vw,10rem)] touch-none cursor-grab select-none overflow-hidden rounded-[10px] p-3 shadow-[0_14px_28px_-14px_rgba(0,0,0,0.35)] active:cursor-grabbing sm:h-44 sm:w-44 sm:p-4"
      style={{ x, y, backgroundColor: note.color }}
    >
      <p className="relative z-10 h-full whitespace-pre-wrap break-words text-xs font-semibold leading-4 text-zinc-800 sm:text-sm sm:leading-5">
        {note.content}
      </p>
      <span className="pointer-events-none absolute bottom-0 right-0 h-6 w-6 bg-black/10 [clip-path:polygon(100%_0,0_100%,100%_100%)] sm:h-8 sm:w-8" />
    </motion.div>
  );
};

const GuestbookNotesWall = () => {
  const { t } = useLanguage();
  const wallRef = useRef(null);
  const sectionRef = useRef(null);
  const [notes, setNotes] = useState([]);
  const [composer, setComposer] = useState(null);
  const [draft, setDraft] = useState({ content: '', color: DEFAULT_NOTE_COLOR });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [realtimeReady, setRealtimeReady] = useState(false);
  const [messageKey, setMessageKey] = useState('');

  useEffect(() => {
    const config = getSupabaseConfigStatus();

    if (!config.configured) {
      setLoading(false);
      setMessageKey('guestbook.configError');
      return undefined;
    }

    let isMounted = true;
    let supabase = null;
    let channel = null;

    const start = async () => {
      setLoading(true);
      try {
        supabase = await getSupabaseClient();
      } catch {
        if (isMounted) {
          setMessageKey('guestbook.loadError');
          setLoading(false);
        }
        return;
      }
      if (!isMounted) return;

      // One query for the whole wall, then live inserts/moves over one channel.
      channel = supabase
        .channel('guestbook_notes_wall')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'guestbook_notes' }, (payload) => {
          setNotes((currentNotes) => upsertNote(currentNotes, payload.new));
        })
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'guestbook_notes' }, (payload) => {
          setNotes((currentNotes) => upsertNote(currentNotes, payload.new));
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') setRealtimeReady(true);
        });

      const { data, error } = await supabase
        .from('guestbook_notes')
        .select(selectColumns)
        .order('created_at', { ascending: true });

      if (!isMounted) return;

      if (error) {
        setMessageKey('guestbook.loadError');
        setLoading(false);
        return;
      }

      setNotes((data || []).map(normalizeNote));
      setMessageKey('');
      setLoading(false);
    };

    // The wall (and the Supabase client it needs) wakes up only as the
    // visitor approaches it, so the first paint never waits on it.
    const section = sectionRef.current;
    let observer = null;
    if (section && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          start();
        }
      }, { rootMargin: '1200px 0px' });
      observer.observe(section);
    } else {
      start();
    }

    return () => {
      isMounted = false;
      observer?.disconnect();
      if (supabase && channel) supabase.removeChannel(channel);
    };
  }, []);

  const openComposer = (xPosition, yPosition) => {
    const wall = wallRef.current;
    if (!wall) return;

    const rect = wall.getBoundingClientRect();
    const formWidth = Math.min(288, rect.width - 32);
    const formHeight = 260;
    const x = clamp(xPosition, 16, Math.max(16, rect.width - formWidth - 16));
    const y = clamp(yPosition, 16, Math.max(16, rect.height - formHeight - 16));

    setComposer({ x, y });
    setDraft({ content: '', color: DEFAULT_NOTE_COLOR });
    setMessageKey('');
  };

  const handleCanvasDoubleClick = (event) => {
    if (event.target !== event.currentTarget) return;

    const rect = event.currentTarget.getBoundingClientRect();
    openComposer(event.clientX - rect.left, event.clientY - rect.top);
  };

  const handleMobileAddNote = () => {
    const wall = wallRef.current;
    if (!wall) return;

    const rect = wall.getBoundingClientRect();
    const formWidth = Math.min(288, rect.width - 32);
    openComposer((rect.width - formWidth) / 2, 24);
  };

  const handlePostNote = async (event) => {
    event.preventDefault();

    const content = draft.content.trim();
    if (!composer || !content) {
      setMessageKey('guestbook.validation.required');
      return;
    }

    setSubmitting(true);
    setMessageKey('');

    try {
      const supabase = await getSupabaseClient();
      const wall = wallRef.current;
      const wallRect = wall?.getBoundingClientRect();
      const noteSize = getResponsiveNoteSize();
      const xPosition = wallRect
        ? toStoredPosition(composer.x, wallRect.width, noteSize)
        : DEFAULT_POSITION_RATIO;
      const yPosition = wallRect
        ? toStoredPosition(composer.y, wallRect.height, noteSize)
        : DEFAULT_POSITION_RATIO;
      const { data, error } = await supabase
        .from('guestbook_notes')
        .insert({
          content: content.slice(0, MAX_NOTE_CHARS),
          color: draft.color,
          x_position: xPosition,
          y_position: yPosition,
        })
        .select(selectColumns)
        .single();

      if (error) throw error;

      setNotes((currentNotes) => upsertNote(currentNotes, data));
      setComposer(null);
      setDraft({ content: '', color: DEFAULT_NOTE_COLOR });
    } catch {
      setMessageKey('guestbook.postError');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMoveNote = async (id, xPosition, yPosition) => {
    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === id ? { ...note, x_position: xPosition, y_position: yPosition } : note
      )
    );

    try {
      const supabase = await getSupabaseClient();
      const { error } = await supabase
        .from('guestbook_notes')
        .update({ x_position: xPosition, y_position: yPosition })
        .eq('id', id);

      if (error) throw error;
      setMessageKey('');
    } catch {
      setMessageKey('guestbook.updateError');
    }
  };

  return (
    <section id="guestbook" ref={sectionRef} className="bg-page py-24 text-page-fg md:py-32">
      <div className="container mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.04em] text-page-fg rtl:normal-case rtl:leading-[1.3] rtl:tracking-normal">
              {t('guestbook.title')}
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-page-muted md:text-base">{t('guestbook.subtitle')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="inline-flex items-center gap-2 text-[13px] font-medium text-page-muted">
              <span aria-hidden="true" className={`h-1.5 w-1.5 rotate-45 ${realtimeReady ? 'bg-signal' : 'bg-page-rule'}`} />
              {realtimeReady ? t('guestbook.live') : t('guestbook.connecting')}
            </p>
            <button
              type="button"
              onClick={handleMobileAddNote}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-page-fg px-5 text-sm font-semibold text-page transition-transform hover:-translate-y-0.5"
            >
              <FaPlus className="h-3 w-3" />
              {t('guestbook.addNote')}
            </button>
          </div>
        </div>

        <div
          ref={wallRef}
          onDoubleClick={handleCanvasDoubleClick}
          aria-label={t('guestbook.canvasLabel')}
          className="relative mt-10 min-h-[460px] overflow-hidden rounded-[28px] bg-page-soft sm:min-h-[600px] md:mt-12"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(var(--page-fg)/0.13)_1px,transparent_1px)] [background-size:24px_24px]" />

          {loading && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-page-soft/80 text-sm font-medium text-page-muted">
              {t('guestbook.loading')}
            </div>
          )}

          {!loading && notes.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-0 grid place-items-center px-6 text-center">
              <p className="max-w-sm text-[15px] font-medium leading-7 text-page-muted">
                {t('guestbook.empty')}
              </p>
            </div>
          )}

          <AnimatePresence>
            {notes.map((note, index) => (
              <StickyNote
                key={note.id}
                note={note}
                index={index}
                wallRef={wallRef}
                onMove={handleMoveNote}
              />
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {composer && (
              <motion.form
                initial={{ opacity: 0, scale: 0.92, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92, y: -8 }}
                transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                onSubmit={handlePostNote}
                onDoubleClick={(event) => event.stopPropagation()}
                className="absolute z-40 w-[calc(100%-2rem)] max-w-72 rounded-2xl bg-page p-4 shadow-[0_24px_48px_-20px_rgba(0,0,0,0.35)]"
                style={{ left: composer.x, top: composer.y }}
              >
                <div className="mb-3 flex items-center justify-between gap-3">
                  <label htmlFor="guestbook-note" className="text-sm font-semibold text-page-fg">
                    {t('guestbook.form.message')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setComposer(null)}
                    className="grid h-8 w-8 place-items-center rounded-full text-page-muted transition-colors hover:bg-page-soft hover:text-page-fg"
                    aria-label={t('guestbook.form.cancel')}
                    title={t('guestbook.form.cancel')}
                  >
                    <FaTimes className="h-3.5 w-3.5" />
                  </button>
                </div>

                <textarea
                  id="guestbook-note"
                  value={draft.content}
                  maxLength={MAX_NOTE_CHARS}
                  autoFocus
                  onChange={(event) =>
                    setDraft((currentDraft) => ({ ...currentDraft, content: event.target.value }))
                  }
                  placeholder={t('guestbook.form.placeholder')}
                  className="h-24 w-full resize-none rounded-xl border border-page-rule bg-page-soft px-3 py-2 text-base leading-6 text-page-fg outline-none transition-colors placeholder:text-page-muted focus:border-page-fg sm:text-sm sm:leading-5"
                />

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2" aria-label={t('guestbook.form.color')}>
                    {NOTE_COLORS.map((color) => {
                      const selected = draft.color === color.hex;

                      return (
                        <button
                          key={color.key}
                          type="button"
                          onClick={() => setDraft((currentDraft) => ({ ...currentDraft, color: color.hex }))}
                          className={`h-9 w-9 rounded-full border border-black/10 transition sm:h-7 sm:w-7 ${
                            selected ? 'ring-2 ring-page-fg ring-offset-2 ring-offset-page' : ''
                          }`}
                          style={{ backgroundColor: color.hex }}
                          aria-label={t(`guestbook.colors.${color.key}`)}
                          title={t(`guestbook.colors.${color.key}`)}
                        />
                      );
                    })}
                  </div>

                  <span className="text-xs font-medium tabular-nums text-page-muted">
                    {draft.content.length}/{MAX_NOTE_CHARS}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting || draft.content.trim().length === 0}
                  className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-page-fg px-4 py-2.5 text-sm font-semibold text-page transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FaPaperPlane className="h-3.5 w-3.5" />
                  {submitting ? t('guestbook.form.posting') : t('guestbook.form.post')}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {messageKey && (
            <div className="absolute bottom-4 left-4 right-4 z-40 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 shadow-sm dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100 sm:left-auto sm:max-w-md">
              {t(messageKey)}
            </div>
          )}
        </div>
        <p className="mt-4 hidden text-[13px] text-page-muted md:block">{t('guestbook.hint')}</p>
      </div>
    </section>
  );
};

export default GuestbookNotesWall;

import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import type { Media } from "../context/MediaContext";
import { AuthContext } from "../context/AuthContext";
import Score from "./Score";

const CONTROL_CLASSES =
  "w-full rounded-xl border border-slate-700/80 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-200 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50";

const LABEL_CLASSES =
  "text-[11px] font-semibold uppercase tracking-wider text-slate-500";

interface MediaDetailsModalProps {
  media: Media;
  onClose: () => void;
  onCommentUpdated: (comment: string) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "long",
        day: "2-digit",
        year: "numeric",
      });
}

function MediaDetailsModal({
  media,
  onClose,
  onCommentUpdated,
}: MediaDetailsModalProps) {
  const authContext = useContext(AuthContext);
  const [comment, setComment] = useState<string>(media.comment ?? "");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<boolean>(false);

  const hasComment = Boolean(comment.trim());

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleSave = async () => {
    if (isSaving) return;

    setIsSaving(true);
    setError(null);
    setSaved(false);

    try {
      const response = await axios.put(
        `${import.meta.env.VITE_URL}/${media._id}`,
        {
          name: media.name,
          completedDate: media.completedDate.split("T")[0],
          score: media.score,
          poster: media.poster,
          mediaType: media.mediaType,
          language: media.language,
          comment: comment.trim() || null,
        },
        {
          headers: {
            Authorization: `Bearer ${authContext?.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        const data = response.data as { comment?: unknown };
        const updatedComment =
          typeof data?.comment === "string" ? data.comment : comment.trim();

        setComment(updatedComment);
        onCommentUpdated(updatedComment);
        setIsEditing(false);
        setSaved(true);
      }
    } catch (requestError) {
      const errorResponse = (
        requestError as {
          response?: { status?: number; data?: { message?: unknown } };
        }
      ).response;

      if (errorResponse?.status === 401) {
        authContext?.logout();
        return;
      }

      const backendMessage = errorResponse?.data?.message;
      setError(
        typeof backendMessage === "string"
          ? backendMessage
          : "Could not save the comment. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-details-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl shadow-black/50"
      >
        <div className="flex items-start gap-3 border-b border-slate-800 p-4 sm:p-5">
          <img
            src={media.poster}
            alt={`${media.name} poster`}
            className="h-28 w-20 shrink-0 rounded-lg object-cover"
          />

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
              {media.mediaType}
            </p>
            <h2
              id="media-details-title"
              className="line-clamp-2 text-lg font-bold leading-snug text-white"
            >
              {media.name}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {media.score > 0 ? (
                <>
                  <Score id={`details-${media._id}`} score={media.score} />
                  <span className="text-xs text-slate-400">
                    {(media.score / 2).toFixed(1)}
                  </span>
                </>
              ) : (
                <span className="text-xs text-slate-500">Not rated</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="size-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3">
              <dt className={LABEL_CLASSES}>Media type</dt>
              <dd className="mt-1 text-sm capitalize text-slate-200">
                {media.mediaType}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3">
              <dt className={LABEL_CLASSES}>Language</dt>
              <dd className="mt-1 text-sm text-slate-200">{media.language}</dd>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3">
              <dt className={LABEL_CLASSES}>Score</dt>
              <dd className="mt-1 text-sm text-slate-200">
                {media.score > 0 ? `${(media.score / 2).toFixed(1)} / 5` : "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/40 p-3">
              <dt className={LABEL_CLASSES}>Completed</dt>
              <dd className="mt-1 text-sm text-slate-200">
                {formatDate(media.completedDate)}
              </dd>
            </div>
          </dl>

          <section className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-200">
                Comments
              </h3>
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setSaved(false);
                    setError(null);
                    setIsEditing(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="size-3.5"
                  >
                    <path d="M21.731 2.269a2.625 2.625 0 0 0-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 0 0 0-3.712ZM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 0 0-1.32 2.214l-.8 2.685a.75.75 0 0 0 .933.933l2.685-.8a5.25 5.25 0 0 0 2.214-1.32l8.4-8.4Z" />
                    <path d="M5.25 5.25a3 3 0 0 0-3 3v10.5a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3V13.5a.75.75 0 0 0-1.5 0v5.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5V8.25a1.5 1.5 0 0 1 1.5-1.5h5.25a.75.75 0 0 0 0-1.5H5.25Z" />
                  </svg>
                  {hasComment ? "Edit comment" : "Add comment"}
                </button>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="mb-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-300"
              >
                <span>{error}</span>
              </div>
            )}

            {saved && !isEditing && (
              <div
                role="status"
                className="mb-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-300"
              >
                Comment saved.
              </div>
            )}

            {isEditing ? (
              <div>
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  className={`${CONTROL_CLASSES} min-h-28 resize-y`}
                  placeholder="Share your thoughts about this media"
                  autoFocus
                />
                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setComment(media.comment ?? "");
                      setIsEditing(false);
                      setError(null);
                    }}
                    disabled={isSaving}
                    className="inline-flex items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/60 px-4 py-2 text-sm font-medium text-slate-300 transition-all hover:border-slate-600 hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSaving && (
                      <span className="loading loading-dots loading-sm"></span>
                    )}
                    Save comment
                  </button>
                </div>
              </div>
            ) : hasComment ? (
              <p className="whitespace-pre-line rounded-xl border border-slate-800/80 bg-slate-900/40 p-4 text-sm leading-relaxed text-slate-300">
                {comment}
              </p>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-800 bg-slate-900/20 p-4 text-sm text-slate-500">
                No comments yet. Add one to remember what you thought about this
                title.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default MediaDetailsModal;

import { BadgeCheck, Eye } from "lucide-react";
import type { MediaItem } from "@/lib/types";
import { paletteOf } from "@/lib/course-theme";
import { formatBytes } from "@/lib/media";
import MediaThumb from "./MediaThumb";

export default function MediaCard({ item, onOpen }: { item: MediaItem; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="card group flex w-full flex-col overflow-hidden text-left transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
    >
      <MediaThumb item={item} />
      <div className="flex flex-1 flex-col p-4">
        <p className="line-clamp-2 font-bold leading-snug">{item.title}</p>
        {item.courseTitle && (
          <p className="mt-1.5 flex items-center gap-1.5 truncate text-xs text-muted">
            <span className={`size-2 shrink-0 rounded-full ${paletteOf(item.color ?? undefined).bar}`} />
            <span className="truncate">{item.lessonTitle ?? item.courseTitle}</span>
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs text-muted">
          <span className="flex min-w-0 items-center gap-1 truncate">
            {item.official ? (
              <>
                <BadgeCheck className="size-3.5 shrink-0 text-sky-500" /> Ziyo jamoasi
              </>
            ) : (
              <span className="truncate">{item.uploader.name}</span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-3 tabular-nums">
            <span className="flex items-center gap-1">
              <Eye className="size-3.5" /> {item.views}
            </span>
            <span>{formatBytes(item.size)}</span>
          </span>
        </div>
      </div>
    </button>
  );
}

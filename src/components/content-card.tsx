
"use client";

import Image from "next/image";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { ContentItem } from "@/lib/types";
import { MoreVertical, Star, Trash2, Edit, Plus, Minus } from "lucide-react";
import { contentTypeIcons } from "@/components/icons";
import { AddContentDialog } from "./add-content-dialog";

interface ContentCardProps {
  item: ContentItem;
  onUpdate: (item: ContentItem) => void;
  onRemove: (id: string) => void;
}

export function ContentCard({ item, onUpdate, onRemove }: ContentCardProps) {
  const Icon = contentTypeIcons[item.type];

  const progress =
    item.type === "manga"
      ? item.totalChapters && item.readChapters
        ? (item.readChapters / item.totalChapters) * 100
        : 0
      : item.totalEpisodes && item.watchedEpisodes
      ? (item.watchedEpisodes / item.totalEpisodes) * 100
      : 0;

  const handleProgressChange = (increment: number) => {
    if (item.type === 'manga' && item.readChapters !== undefined) {
      const newProgress = Math.min(Math.max(0, item.readChapters + increment), item.totalChapters || Infinity);
      onUpdate({ ...item, readChapters: newProgress });
    } else if ((item.type === 'series' || item.type === 'anime') && item.watchedEpisodes !== undefined) {
      const newProgress = Math.min(Math.max(0, item.watchedEpisodes + increment), item.totalEpisodes || Infinity);
      onUpdate({ ...item, watchedEpisodes: newProgress });
    }
  };


  return (
    <Card className="flex flex-col overflow-hidden transition-transform duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl">
      <CardHeader className="p-0 relative">
        <div className="absolute top-2 right-2 z-10">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-black/50 hover:bg-black/70 text-white">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <AddContentDialog onSave={(data) => onUpdate({...item, ...data})} itemToEdit={item} triggerButton="edit" />
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => onRemove(item.id)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {item.imageUrl ? (
            <Image
            src={item.imageUrl}
            alt={`Cover for ${item.title}`}
            width={500}
            height={750}
            className="aspect-[2/3] w-full object-cover"
            data-ai-hint={item.imageHint}
            />
        ) : (
            <div className="aspect-[2/3] w-full bg-muted flex items-center justify-center">
                <Icon className="h-16 w-16 text-muted-foreground/30" />
            </div>
        )}
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <div className="flex items-start justify-between gap-2">
            <h3 className="font-headline font-semibold leading-tight line-clamp-2">
                {item.title}
            </h3>
            <div className="flex-shrink-0 text-muted-foreground" title={item.type}>
                <Icon className="h-5 w-5" />
            </div>
        </div>
        {item.rating != null && (
          <div className="mt-1 flex items-center gap-1 text-sm text-amber-400">
            <Star className="h-4 w-4 fill-current" />
            <span>{item.rating.toFixed(1)}</span>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col items-start gap-3 p-4 pt-0">
        {(item.type === "series" || item.type === "anime" || item.type === "manga") &&
          (item.watchedEpisodes != null || item.readChapters != null) && (
            <div className="w-full">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>
                  {item.type === "manga" ? "Chapters" : "Episodes"}
                </span>
                <span>
                  {item.type === "manga"
                    ? `${item.readChapters || 0} / ${item.totalChapters || "∞"}`
                    : `${item.watchedEpisodes || 0} / ${item.totalEpisodes || "∞"}`}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
               <div className="flex justify-end gap-1 mt-2">
                  <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => handleProgressChange(-1)}>
                      <Minus className="h-4 w-4"/>
                  </Button>
                  <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => handleProgressChange(1)}>
                      <Plus className="h-4 w-4"/>
                  </Button>
               </div>
            </div>
          )}
      </CardFooter>
    </Card>
  );
}

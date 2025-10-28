"use client";

import type { ContentItem, ContentStatus } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContentCard } from "@/components/content-card";
import { contentStatuses } from "@/lib/types";
import { Frown } from "lucide-react";

interface ContentTabsProps {
  items: ContentItem[];
  onUpdateItem: (item: ContentItem) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: (item: Omit<ContentItem, "id">) => void;
}

export function ContentTabs({ items, onUpdateItem, onRemoveItem, onAddItem }: ContentTabsProps) {
  const defaultTab = items.some(item => item.status === 'Watching') ? 'Watching' : 'To Watch';

  return (
    <div className="container py-6">
      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5 h-auto">
          {contentStatuses.map((status) => (
            <TabsTrigger key={status} value={status}>
              {status}
            </TabsTrigger>
          ))}
        </TabsList>
        {contentStatuses.map((status) => {
          const filteredItems = items.filter((item) => item.status === status);
          return (
            <TabsContent key={status} value={status}>
              {filteredItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {filteredItems.map((item) => (
                    <ContentCard
                      key={item.id}
                      item={item}
                      onUpdate={onUpdateItem}
                      onRemove={onRemoveItem}
                      onSave={onUpdateItem}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-24 text-center">
                    <Frown className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-headline font-semibold text-muted-foreground">Nothing here... yet!</h3>
                    <p className="text-muted-foreground mt-2">Add something to this list to see it here.</p>
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

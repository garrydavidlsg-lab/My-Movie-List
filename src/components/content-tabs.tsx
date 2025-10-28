"use client";

import type { ContentItem, ContentStatus, ContentType } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContentCard } from "@/components/content-card";
import { contentStatuses, contentTypes } from "@/lib/types";
import { Frown, Search } from "lucide-react";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

interface ContentTabsProps {
  items: ContentItem[];
  onUpdateItem: (item: ContentItem) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: (item: Omit<ContentItem, "id">) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterType: ContentType | 'all';
  setFilterType: (type: ContentType | 'all') => void;
}

export function ContentTabs({ items, onUpdateItem, onRemoveItem, onAddItem, searchTerm, setSearchTerm, filterType, setFilterType }: ContentTabsProps) {
  const defaultTab = items.some(item => item.status === 'Watching') ? 'Watching' : 'To Watch';
  
  const getVisibleItems = (status: ContentStatus) => {
    return items.filter(item => item.status === status);
  }

  return (
    <div className="container py-6">
       <div className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by title..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterType} onValueChange={(value) => setFilterType(value as ContentType | 'all')}>
              <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {contentTypes.map(type => (
                      <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
                  ))}
              </SelectContent>
          </Select>
      </div>

      <Tabs defaultValue={defaultTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 sm:grid-cols-5 h-auto">
          {contentStatuses.map((status) => (
            <TabsTrigger key={status} value={status}>
              {status}
            </TabsTrigger>
          ))}
        </TabsList>
        {contentStatuses.map((status) => {
          const filteredItems = getVisibleItems(status);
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
                    <p className="text-muted-foreground mt-2">
                      {searchTerm || filterType !== 'all' 
                        ? "No items match your current filter."
                        : "Add something to this list to see it here."
                      }
                    </p>
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

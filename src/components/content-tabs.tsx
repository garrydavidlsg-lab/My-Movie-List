"use client";

import type { ContentItem, ContentStatus, ContentType } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ContentCard } from "@/components/content-card";
import { contentStatuses, contentTypes } from "@/lib/types";
import { Frown, Search } from "lucide-react";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useState, useEffect } from "react";

interface ContentTabsProps {
  items: ContentItem[];
  onUpdateItem: (item: ContentItem) => void;
  onRemoveItem: (id: string) => void;
  onAddItem: (item: Omit<ContentItem, "id" | "userId">) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterType: ContentType | 'all';
  setFilterType: (type: ContentType | 'all') => void;
}

export function ContentTabs({ items, onUpdateItem, onRemoveItem, onAddItem, searchTerm, setSearchTerm, filterType, setFilterType }: ContentTabsProps) {
  const [activeTab, setActiveTab] = useState<ContentStatus>('Watching');

  // This effect now only runs when the list of items or the type filter changes.
  // It sets an intelligent default tab but does not interfere with user clicks.
  useEffect(() => {
    const getBestTab = () => {
        // Prioritize keeping the current tab if it still has items
        const hasItemsInCurrentTab = items.some(item => item.status === activeTab);
        if (hasItemsInCurrentTab) {
            return activeTab;
        }
        // Fallback logic
        const watchingItems = items.some(item => item.status === 'Watching');
        if (watchingItems) return 'Watching';

        const toWatchItems = items.some(item => item.status === 'To Watch');
        if (toWatchItems) return 'To Watch';
        
        for (const status of contentStatuses) {
            if (items.some(item => item.status === status)) {
                return status;
            }
        }
        
        return 'To Watch';
    };
    setActiveTab(getBestTab());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, filterType]);
  
  const getVisibleItems = (status: ContentStatus) => {
    return items.filter(item => item.status === status);
  }

  return (
    <div className="container py-4 md:py-6">
       <div className="flex flex-col sm:flex-row gap-4 mb-4">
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
              <SelectTrigger className="w-full sm:w-[180px]">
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

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as ContentStatus)} className="w-full">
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
            <TabsContent key={status} value={status} className="mt-4">
              {filteredItems.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                  {filteredItems.map((item) => (
                    <ContentCard
                      key={item.id}
                      item={item}
                      onUpdate={onUpdateItem}
                      onRemove={onRemoveItem}
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 py-24 text-center mt-4">
                    <Frown className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-headline font-semibold text-muted-foreground">Nothing here... yet!</h3>
                    <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                      {searchTerm || filterType !== 'all' 
                        ? "No items match your current search or filter."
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
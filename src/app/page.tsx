"use client";

import { useState } from "react";
import { initialContent } from "@/lib/data";
import type { ContentItem } from "@/lib/types";
import { Header } from "@/components/header";
import { ContentTabs } from "@/components/content-tabs";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [items, setItems] = useState<ContentItem[]>(initialContent);
  const { toast } = useToast();

  const handleAddItem = (newItemData: Omit<ContentItem, "id">) => {
    const newItem: ContentItem = {
      id: Date.now().toString(),
      ...newItemData,
      imageUrl:
        newItemData.imageUrl ||
        `https://picsum.photos/seed/${Date.now()}/500/750`,
      imageHint: newItemData.imageHint || "custom entry",
    };
    setItems((prev) => [newItem, ...prev]);
    toast({
      title: "Item Added",
      description: `${newItem.title} has been added to your list.`,
    });
  };

  const handleUpdateItem = (updatedItem: ContentItem) => {
    setItems((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
    toast({
      title: "Item Updated",
      description: `${updatedItem.title} has been updated.`,
    });
  };

  const handleRemoveItem = (itemId: string) => {
    const itemToRemove = items.find((i) => i.id === itemId);
    setItems((prev) => prev.filter((item) => item.id !== itemId));
    if (itemToRemove) {
      toast({
        title: "Item Removed",
        description: `${itemToRemove.title} has been removed from your list.`,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header onAddItem={handleAddItem} />
      <main className="flex-1">
        <ContentTabs
          items={items}
          onUpdateItem={handleUpdateItem}
          onRemoveItem={handleRemoveItem}
          onAddItem={handleAddItem}
        />
      </main>
    </div>
  );
}

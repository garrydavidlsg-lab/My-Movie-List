"use client";

import { useState, useMemo, useEffect } from "react";
import { collection, doc, query } from "firebase/firestore";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { Header } from "@/components/header";
import { ContentTabs } from "@/components/content-tabs";
import { useToast } from "@/hooks/use-toast";
import type { ContentItem, ContentType } from "@/lib/types";
import { useRouter } from "next/navigation";
import { setDoc } from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { FullPageSpinner } from "@/components/full-page-spinner";

export default function Home() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<ContentType | 'all'>('all');
  const router = useRouter();

  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const contentCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, `users/${user.uid}/content`);
  }, [user, firestore]);

  const contentQuery = useMemoFirebase(() => {
    if (!contentCollectionRef) return null;
    return query(contentCollectionRef);
  }, [contentCollectionRef]);

  const { data: items, isLoading: isItemsLoading } = useCollection<ContentItem>(contentQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace("/login");
    }
  }, [isUserLoading, user, router]);

  if (isUserLoading || isItemsLoading || !user) {
    return <FullPageSpinner />;
  }

  const handleAddItem = (newItemData: Omit<ContentItem, "id" | "userId">) => {
    if (!contentCollectionRef || !user) return;
    const newDocRef = doc(contentCollectionRef);
    const newItem: ContentItem = {
      id: newDocRef.id,
      userId: user.uid,
      ...newItemData,
      imageUrl: newItemData.imageUrl || `https://picsum.photos/seed/${Date.now()}/500/750`,
      imageHint: newItemData.imageHint || "custom entry",
    };

    toast({
        title: "Item Added",
        description: `${newItem.title} has been added to your list.`,
    });

    setDoc(newDocRef, newItem)
        .catch((e: any) => {
            const contextualError = new FirestorePermissionError({
                operation: 'create',
                path: newDocRef.path,
                requestResourceData: newItem
            })
            errorEmitter.emit('permission-error', contextualError);
        });
  };

  const handleUpdateItem = (updatedItem: ContentItem) => {
    if (!firestore || !user) return;
    const docRef = doc(firestore, `users/${user.uid}/content`, updatedItem.id);
    updateDocumentNonBlocking(docRef, updatedItem);
    toast({
      title: "Item Updated",
      description: `${updatedItem.title} has been updated.`,
    });
  };

  const handleRemoveItem = (itemId: string) => {
    const itemToRemove = items?.find((i) => i.id === itemId);
    if (!itemToRemove || !firestore || !user) return;

    const docRef = doc(firestore, `users/${user.uid}/content`, itemId);
    deleteDocumentNonBlocking(docRef);

    toast({
      title: "Item Removed",
      description: `${itemToRemove.title} has been removed from your list.`,
      variant: "destructive",
    });
  };

  const filteredItems = (items || [])
    .filter(item => filterType === 'all' || item.type === filterType)
    .filter(item => item.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header onAddItem={handleAddItem} />
      <main className="flex-1">
        <ContentTabs
          items={filteredItems}
          onUpdateItem={handleUpdateItem}
          onRemoveItem={handleRemoveItem}
          onAddItem={handleAddItem}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterType={filterType}
          setFilterType={setFilterType}
        />
      </main>
    </div>
  );
}

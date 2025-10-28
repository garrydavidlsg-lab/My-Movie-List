"use client";

import { LogOut } from "lucide-react";
import { Button } from "./ui/button";
import type { ContentItem } from "@/lib/types";
import { AddContentDialog } from "@/components/add-content-dialog";
import { useAuth, useUser } from "@/firebase";

export function Header({
  onAddItem,
}: {
  onAddItem: (item: Omit<ContentItem, "id" | "userId">) => void;
}) {
  const auth = useAuth();
  const { user } = useUser();

  const handleSignOut = () => {
    auth?.signOut();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex">
          <a className="mr-6 flex items-center space-x-2" href="/">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-6 w-6 text-primary"
            >
              <path d="M7 20v-4" />
              <path d="M10 20v-7" />
              <path d="M13 20v-10" />
              <path d="M16 20v-13" />
              <path d="M19 20v-16" />
              <path d="M4 20h18" />
            </svg>
            <span className="hidden font-bold font-headline sm:inline-block">
              MyList Companion
            </span>
          </a>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          {user && (
            <>
              <AddContentDialog onSave={onAddItem} triggerButton="newItem" />
              <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign Out">
                <LogOut />
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

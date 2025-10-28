
"use client";

import { useState, useRef, useEffect, ChangeEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PlusCircle, FilePenLine, Camera, Upload, Trash2, SwitchCamera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ContentItem, ContentType, ContentStatus } from "@/lib/types";
import { contentTypes, contentStatuses } from "@/lib/types";
import { ScrollArea } from "./ui/scroll-area";
import { contentTypeIcons } from "./icons";
import { DropdownMenuItem } from "./ui/dropdown-menu";
import { Alert, AlertTitle, AlertDescription } from "./ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

const formSchema = z
  .object({
    title: z.string().min(1, "Title is required"),
    type: z.enum(contentTypes),
    status: z.enum(contentStatuses),
    imageUrl: z.string().optional().or(z.literal("")),
    rating: z.coerce.number().min(0).max(10).optional(),
    currentSeason: z.coerce.number().optional(),
    totalEpisodes: z.coerce.number().optional(),
    watchedEpisodes: z.coerce.number().optional(),
    totalChapters: z.coerce.number().optional(),
    readChapters: z.coerce.number().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "series" || data.type === "anime") {
      if (data.watchedEpisodes && data.totalEpisodes && data.watchedEpisodes > data.totalEpisodes) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Watched cannot exceed total episodes.",
          path: ["watchedEpisodes"],
        });
      }
    }
    if (data.type === "manga") {
      if (data.readChapters && data.totalChapters && data.readChapters > data.totalChapters) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Read cannot exceed total chapters.",
          path: ["readChapters"],
        });
      }
    }
  });

type FormValues = z.infer<typeof formSchema>;

interface AddContentDialogProps {
  onSave: (data: Omit<ContentItem, "id" | "userId">) => void;
  itemToEdit?: ContentItem;
  triggerButton: "newItem" | "edit";
}

export function AddContentDialog({ onSave, itemToEdit, triggerButton }: AddContentDialogProps) {
  const [open, setOpen] = useState(false);
  const isEditMode = !!itemToEdit;
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const [isCapturing, setIsCapturing] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(itemToEdit?.imageUrl || null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [currentDeviceId, setCurrentDeviceId] = useState<string | undefined>(undefined);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: isEditMode
      ? {
          ...itemToEdit,
          rating: itemToEdit.rating ?? '',
          currentSeason: itemToEdit.currentSeason ?? '',
          totalEpisodes: itemToEdit.totalEpisodes ?? '',
          watchedEpisodes: itemToEdit.watchedEpisodes ?? '',
          totalChapters: itemToEdit.totalChapters ?? '',
          readChapters: itemToEdit.readChapters ?? '',
          imageUrl: itemToEdit.imageUrl ?? '',
        }
      : {
          title: "",
          type: "movie",
          status: "To Watch",
          imageUrl: "",
          rating: '',
          currentSeason: '',
          totalEpisodes: '',
          watchedEpisodes: '',
          totalChapters: '',
          readChapters: '',
        },
  });

  const contentType = form.watch("type");

  const stopCameraStream = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    const getCameraDevices = async () => {
        try {
            await navigator.mediaDevices.getUserMedia({ video: true }); // Prompt for permission
            const allDevices = await navigator.mediaDevices.enumerateDevices();
            const videoDevices = allDevices.filter(device => device.kind === 'videoinput');
            setDevices(videoDevices);
            if (videoDevices.length > 0 && !currentDeviceId) {
                setCurrentDeviceId(videoDevices[0].deviceId);
            }
        } catch (error) {
            console.error("Could not enumerate devices:", error);
        }
    };
    getCameraDevices();
  }, [currentDeviceId]);


  useEffect(() => {
    if (open && isCapturing) {
      const getCameraPermission = async () => {
        if (!currentDeviceId && devices.length > 0) {
            setCurrentDeviceId(devices[0].deviceId);
        }
        if (!navigator.mediaDevices?.getUserMedia) {
            setHasCameraPermission(false);
            return;
        }

        stopCameraStream(); // Stop any existing stream

        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: currentDeviceId ? { exact: currentDeviceId } : undefined } });
          setHasCameraPermission(true);

          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error("Error accessing camera:", error);
          setHasCameraPermission(false);
          toast({
            variant: "destructive",
            title: "Camera Access Denied",
            description: "Please enable camera permissions in your browser settings to use this app.",
          });
        }
      };
      getCameraPermission();
    } else {
      stopCameraStream();
    }
    
    return () => {
        stopCameraStream();
    }
  }, [open, isCapturing, currentDeviceId, devices, toast]);

  const handleSwitchCamera = () => {
    if (devices.length > 1) {
        const currentIndex = devices.findIndex(device => device.deviceId === currentDeviceId);
        const nextIndex = (currentIndex + 1) % devices.length;
        setCurrentDeviceId(devices[nextIndex].deviceId);
    }
  };


  function onSubmit(data: FormValues) {
    const saveData = { ...data, imageUrl: imagePreviewUrl || "" };
    const finalData = isEditMode ? { ...itemToEdit, ...saveData } : saveData;
    onSave(finalData as Omit<ContentItem, "id" | "userId">);
    setOpen(false);
    if (!isEditMode) {
      form.reset();
      setImagePreviewUrl(null);
    }
    setIsCapturing(false);
  }

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");
        setImagePreviewUrl(dataUrl);
        form.setValue("imageUrl", dataUrl);
        setIsCapturing(false);
      }
    }
  };
  
  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        setImagePreviewUrl(dataUrl);
        form.setValue("imageUrl", dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = () => {
    setImagePreviewUrl(null);
    form.setValue("imageUrl", "");
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  const trigger = triggerButton === "newItem" ? (
      <Button>
        <PlusCircle className="mr-2 h-4 w-4" />
        Add New
      </Button>
  ) : (
    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
        <FilePenLine className="mr-2 h-4 w-4" />
        Edit
    </DropdownMenuItem>
  );

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) {
            setIsCapturing(false);
        }
    }}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">
            {isEditMode ? "Edit Item" : "Add a New Item"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode ? "Update the details for this item in your list." : "Add a new movie, series, anime, or manga to your list."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <ScrollArea className="h-[65vh] sm:h-[60vh] pr-6">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., The Matrix" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {contentTypes.map((type) => {
                            const Icon = contentTypeIcons[type];
                            return (
                                <SelectItem key={type} value={type}>
                                    <div className="flex items-center gap-2">
                                        <Icon className="h-4 w-4"/>
                                        <span className="capitalize">{type}</span>
                                    </div>
                                </SelectItem>
                            )
                          })}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {contentStatuses.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {(contentType === "series" || contentType === "anime") && (
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="currentSeason"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Season</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="1" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="watchedEpisodes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Watched Eps</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="totalEpisodes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Eps</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="12" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                 </div>
              )}

              {contentType === "manga" && (
                 <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="readChapters"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Read Chapters</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="totalChapters"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Chapters</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="100" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                 </div>
              )}
              
               <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Rating (0-10)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" min="0" max="10" placeholder="8.5" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormItem>
                  <FormLabel>Image</FormLabel>
                  <Tabs defaultValue="upload" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="upload" onClick={() => setIsCapturing(false)}><Upload className="mr-2 h-4 w-4"/>Upload</TabsTrigger>
                        <TabsTrigger value="camera" onClick={() => setIsCapturing(true)}><Camera className="mr-2 h-4 w-4"/>Camera</TabsTrigger>
                    </TabsList>
                    <TabsContent value="upload">
                        <div className="rounded-md border border-input p-4 space-y-4">
                           {imagePreviewUrl && !isCapturing && (
                            <div className="relative">
                               <img src={imagePreviewUrl} alt="Preview" className="w-full h-auto rounded-md" />
                               <Button type="button" size="icon" variant="destructive" className="absolute top-2 right-2 h-7 w-7" onClick={handleImageRemove}>
                                    <Trash2 className="h-4 w-4"/>
                               </Button>
                            </div>
                           )}
                           <Input type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="text-sm" />
                        </div>
                    </TabsContent>
                    <TabsContent value="camera">
                         <div className="relative rounded-md border border-input p-4 space-y-4">
                          {isCapturing ? (
                            <>
                              <div className="relative">
                                  <video ref={videoRef} className="w-full aspect-video rounded-md bg-muted" autoPlay muted playsInline />
                                  {hasCameraPermission === false && (
                                      <div className="absolute inset-0 flex items-center justify-center">
                                        <Alert variant="destructive" className="w-auto">
                                          <AlertTitle>Camera Access Required</AlertTitle>
                                          <AlertDescription>
                                            Please allow camera access.
                                          </AlertDescription>
                                        </Alert>
                                      </div>
                                    )}
                              </div>
                              <div className="flex gap-2 justify-end">
                                {devices.length > 1 && (
                                    <Button type="button" variant="outline" size="icon" onClick={handleSwitchCamera}>
                                        <SwitchCamera className="h-4 w-4" />
                                    </Button>
                                )}
                                <Button type="button" onClick={handleCapture} disabled={hasCameraPermission === false}>
                                    <Camera className="mr-2 h-4 w-4" /> Capture
                                </Button>
                                <Button type="button" variant="outline" onClick={() => setIsCapturing(false)}>
                                    Cancel
                                </Button>
                              </div>
                            </>
                          ) : imagePreviewUrl ? (
                             <div className="relative">
                               <img src={imagePreviewUrl} alt="Captured" className="w-full h-auto rounded-md" />
                                <Button type="button" size="icon" variant="destructive" className="absolute top-2 right-2 h-7 w-7" onClick={handleImageRemove}>
                                    <Trash2 className="h-4 w-4"/>
                                </Button>
                            </div>
                          ) : (
                            <div className="text-center text-sm text-muted-foreground py-8">
                                Switch to camera to take a photo.
                            </div>
                          )}
                        </div>
                    </TabsContent>
                  </Tabs>
                </FormItem>

            </div>
            </ScrollArea>
            <DialogFooter className="pt-6">
              <Button variant="outline" type="button" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{isEditMode ? "Save Changes" : "Add Item"}</Button>
            </DialogFooter>
          </form>
        </Form>
        <canvas ref={canvasRef} className="hidden"></canvas>
      </DialogContent>
    </Dialog>
  );
}

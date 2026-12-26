"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Crop,
  Edit3,
  GripVertical,
  Images,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Star,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  CLIENT_CATEGORIES,
  ClientDeployment,
  DEFAULT_CLIENTS,
  PRODUCT_GIVEN_OPTIONS,
} from "@/lib/tapto-data";
import ImageCropModal, { CropResult } from "@/components/ImageCropModal";

const UPLOAD_CATEGORIES = CLIENT_CATEGORIES.filter(
  (c): c is Exclude<(typeof CLIENT_CATEGORIES)[number], "All"> => c !== "All"
);

interface QueuedPhoto {
  id: string;
  dataUrl: string;
  meta: string;
}

interface CropTarget {
  src: string;
  title: string;
  revokeOnClose?: boolean;
  onSave: (result: CropResult) => void;
}

/**
 * Compresses & resizes uploaded photo on the client side using HTML5 <canvas>
 * to max 1200px width (WebP with JPEG fallback) so the main site stays fast.
 */
async function compressImageClientSide(file: File): Promise<CropResult> {
  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Failed to decode image"));
      el.src = bitmapUrl;
    });

    const maxWidth = 1200;
    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const targetW = Math.round(img.width * scale);
    const targetH = Math.round(img.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    ctx.drawImage(img, 0, 0, targetW, targetH);

    let dataUrl = canvas.toDataURL("image/webp", 0.85);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    }

    const kb = Math.round((dataUrl.length * 3) / 4 / 1024);
    return { dataUrl, width: targetW, height: targetH, kb };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export default function AdminPage() {
  const [authMode, setAuthMode] = useState<"passcode" | "email">("passcode");
  const [supabaseAuthEnabled, setSupabaseAuthEnabled] = useState(false);
  const [passcodeEnabled, setPasscodeEnabled] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passcode, setPasscode] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [clients, setClients] = useState<ClientDeployment[]>(DEFAULT_CLIENTS);
  const [dbCount, setDbCount] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // Upload Form State (Multi-image for same brand)
  const [companyName, setCompanyName] = useState("");
  const [category, setCategory] = useState<ClientDeployment["category"]>(
    UPLOAD_CATEGORIES[0]
  );
  const [productGiven, setProductGiven] = useState<string>(
    PRODUCT_GIVEN_OPTIONS[0]
  );
  const [queuedPhotos, setQueuedPhotos] = useState<QueuedPhoto[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Active Crop Modal State
  const [cropTarget, setCropTarget] = useState<CropTarget | null>(null);

  // Inline Edit State (supports editing text + multiple photos for existing brand)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingEditId, setSavingEditId] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [editOriginalName, setEditOriginalName] = useState("");
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState<
    ClientDeployment["category"]
  >(UPLOAD_CATEGORIES[0]);
  const [editProduct, setEditProduct] = useState("");
  const [editImages, setEditImages] = useState<string[]>([]);
  const [healthState, setHealthState] = useState<{
    ok: boolean;
    label: string;
  } | null>(null);

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        table?: { status?: string; error?: string };
        storage?: { status?: string; error?: string };
      };
      if (res.ok && data.ok) {
        setHealthState({ ok: true, label: "Supabase DB & Storage Connected" });
      } else {
        const msg =
          data.table?.error ||
          data.storage?.error ||
          "Supabase connection error";
        setHealthState({ ok: false, label: msg });
      }
    } catch {
      setHealthState({ ok: false, label: "Unable to check /api/health" });
    }
  }, []);

  const fetchClients = useCallback(async () => {
    try {
      const res = await fetch("/api/clients", { cache: "no-store" });
      const data = (await res.json()) as {
        clients?: ClientDeployment[];
        dbCount?: number;
        error?: string;
      };
      if (!res.ok) {
        setErrorBanner(
          data.error || `Supabase API returned HTTP ${res.status}.`
        );
        return;
      }
      setErrorBanner(null);
      if (Array.isArray(data.clients)) {
        setClients(data.clients);
      }
      if (typeof data.dbCount === "number") {
        setDbCount(data.dbCount);
      }
    } catch {
      setErrorBanner("Unable to reach /api/clients.");
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const data = (await res.json()) as {
          authenticated?: boolean;
          supabaseAuthEnabled?: boolean;
          passcodeEnabled?: boolean;
        };
        if (!active) return;

        const supaOn = Boolean(data.supabaseAuthEnabled);
        const passOn = Boolean(data.passcodeEnabled);
        setSupabaseAuthEnabled(supaOn);
        setPasscodeEnabled(passOn);
        if (supaOn && !passOn) {
          setAuthMode("email");
        }

        if (res.ok && data.authenticated) {
          setIsAuthenticated(true);
          await Promise.all([fetchClients(), checkHealth()]);
        }
      } catch {
        // Unauthenticated
      } finally {
        if (active) setAuthChecking(false);
      }
    }
    restoreSession();
    return () => {
      active = false;
    };
  }, [fetchClients, checkHealth]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    try {
      const payload =
        authMode === "email"
          ? { email: email.trim(), password }
          : { passcode };

      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setIsAuthenticated(true);
        setPasscode("");
        setPassword("");
        await Promise.all([fetchClients(), checkHealth()]);
      } else {
        setAuthError(data.error || "Authentication failed.");
      }
    } catch {
      setAuthError("Unable to reach authentication server.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {
      // Ignore network errors on logout
    }
    setIsAuthenticated(false);
  };

  const closeCropModal = () => {
    if (cropTarget?.revokeOnClose) {
      URL.revokeObjectURL(cropTarget.src);
    }
    setCropTarget(null);
  };

  // Handle single or multiple files dropped/chosen in the Add Brand form
  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) {
      setStatusMessage("Please select valid image files (JPG, PNG, or WebP).");
      return;
    }

    setStatusMessage(null);

    // For a single file, launch the interactive cropper right away
    if (files.length === 1) {
      const objectUrl = URL.createObjectURL(files[0]);
      setCropTarget({
        src: objectUrl,
        title: `Crop Photo — ${files[0].name}`,
        revokeOnClose: true,
        onSave: (result) => {
          setQueuedPhotos((prev) => [
            ...prev,
            {
              id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              dataUrl: result.dataUrl,
              meta: `${result.width}×${result.height}px • ${result.kb} KB`,
            },
          ]);
        },
      });
      return;
    }

    // For multiple files selected at once, compress all and allow cropping any individually
    try {
      const processed = await Promise.all(
        files.map(async (file, idx) => {
          const result = await compressImageClientSide(file);
          return {
            id: `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
            dataUrl: result.dataUrl,
            meta: `${result.width}×${result.height}px • ${result.kb} KB`,
          };
        })
      );
      setQueuedPhotos((prev) => [...prev, ...processed]);
    } catch {
      setStatusMessage("Could not process one or more selected images.");
    }
  };

  const handleSetQueuedCover = (index: number) => {
    if (index === 0) return;
    setQueuedPhotos((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      return [chosen, ...copy];
    });
  };

  const handleRemoveQueued = (id: string) => {
    setQueuedPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleCropQueued = (photo: QueuedPhoto) => {
    setCropTarget({
      src: photo.dataUrl,
      title: "Crop Brand Photo",
      onSave: (result) => {
        setQueuedPhotos((prev) =>
          prev.map((p) =>
            p.id === photo.id
              ? {
                  ...p,
                  dataUrl: result.dataUrl,
                  meta: `${result.width}×${result.height}px • ${result.kb} KB`,
                }
              : p
          )
        );
      },
    });
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || queuedPhotos.length === 0 || !isAuthenticated) {
      setStatusMessage(
        "Please provide a Client / Company Name and at least one image."
      );
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    const imagesData = queuedPhotos.map((p) => p.dataUrl);

    try {
      const formData = new FormData();
      formData.append("clientName", companyName.trim());
      formData.append("category", category);
      formData.append("productType", productGiven);

      await Promise.all(
        imagesData.map(async (dataUrl, idx) => {
          const blobRes = await fetch(dataUrl);
          const blob = await blobRes.blob();
          const ext = blob.type.includes("webp") ? "webp" : "jpg";
          if (idx === 0) {
            formData.append("file", blob, `cover.${ext}`);
          }
          formData.append("files", blob, `photo-${idx + 1}.${ext}`);
        })
      );

      const res = await fetch("/api/clients", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        clients?: ClientDeployment[];
        dbCount?: number;
        error?: string;
      };

      if (res.ok && Array.isArray(data.clients)) {
        setErrorBanner(null);
        setClients(data.clients);
        if (typeof data.dbCount === "number") setDbCount(data.dbCount);
        setCompanyName("");
        setQueuedPhotos([]);
        setStatusMessage(
          `Uploaded ${imagesData.length} photo(s) to Supabase Storage & Postgres.`
        );
      } else {
        setErrorBanner(
          data.error || "Failed to save deployment to Supabase."
        );
      }
    } catch {
      setErrorBanner("Network error while uploading to Supabase.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeedDefaults = async () => {
    if (!isAuthenticated) return;
    setIsSeeding(true);
    setErrorBanner(null);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action: "seed" }),
      });
      const data = (await res.json()) as {
        clients?: ClientDeployment[];
        dbCount?: number;
        error?: string;
      };
      if (res.ok && Array.isArray(data.clients)) {
        setClients(data.clients);
        if (typeof data.dbCount === "number") setDbCount(data.dbCount);
        setStatusMessage("Seeded default Bengaluru clients into Supabase.");
      } else {
        setErrorBanner(data.error || "Failed to seed default clients.");
      }
    } catch {
      setErrorBanner("Network error while seeding default clients.");
    } finally {
      setIsSeeding(false);
    }
  };

  const syncListUpdate = async (updatedList: ClientDeployment[]) => {
    if (!isAuthenticated) return;
    setClients(updatedList);
    try {
      const res = await fetch("/api/clients", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ clients: updatedList }),
      });
      const data = (await res.json()) as {
        clients?: ClientDeployment[];
        dbCount?: number;
        error?: string;
      };
      if (res.ok && Array.isArray(data.clients)) {
        setErrorBanner(null);
        setClients(data.clients);
        if (typeof data.dbCount === "number") setDbCount(data.dbCount);
        setStatusMessage("Saved order to Supabase.");
      } else {
        setErrorBanner(data.error || "Failed to sync order to Supabase.");
      }
    } catch {
      setErrorBanner("Network error while saving order.");
    }
  };

  const commitReorder = async (fromIndex: number, toIndex: number) => {
    setDraggedIndex(null);
    setDragOverIndex(null);
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= clients.length ||
      toIndex >= clients.length
    ) {
      return;
    }
    const copy = [...clients];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    await syncListUpdate(copy);
  };

  const startTouchDrag = (
    e: React.PointerEvent<HTMLElement>,
    startIdx: number
  ) => {
    if (e.pointerType === "mouse" || editingId !== null) return;
    e.preventDefault();
    setDraggedIndex(startIdx);
    setDragOverIndex(startIdx);
    let latestTargetIdx = startIdx;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const el = document.elementFromPoint(
        moveEvent.clientX,
        moveEvent.clientY
      );
      const row = el?.closest<HTMLElement>("[data-client-index]");
      if (row?.dataset.clientIndex !== undefined) {
        const hoveredIdx = Number(row.dataset.clientIndex);
        if (!Number.isNaN(hoveredIdx)) {
          latestTargetIdx = hoveredIdx;
          setDragOverIndex(hoveredIdx);
        }
      }
    };

    const handlePointerEnd = () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);
      void commitReorder(startIdx, latestTargetIdx);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: false,
    });
    window.addEventListener("pointerup", handlePointerEnd);
    window.addEventListener("pointercancel", handlePointerEnd);
  };

  const handleDelete = async (id: string) => {
    if (!isAuthenticated) return;
    try {
      const res = await fetch(`/api/clients?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        clients?: ClientDeployment[];
        dbCount?: number;
        error?: string;
      };
      if (res.ok && Array.isArray(data.clients)) {
        setErrorBanner(null);
        setClients(data.clients);
        if (typeof data.dbCount === "number") setDbCount(data.dbCount);
        setStatusMessage("Deleted from Supabase Storage & Postgres.");
      } else {
        setErrorBanner(data.error || "Failed to delete client.");
      }
    } catch {
      setErrorBanner("Network error while deleting client.");
    }
  };

  const startEdit = (client: ClientDeployment) => {
    setEditingId(client.id);
    setEditError(null);
    setEditOriginalName(client.companyName);
    setEditName(client.companyName);
    setEditCategory(client.category);
    setEditProduct(client.productGiven);
    setEditImages(
      client.images && client.images.length > 0
        ? [...client.images]
        : [client.image]
    );
  };

  const handleAddFilesToExistingBrand = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) return;

    if (files.length === 1) {
      const objectUrl = URL.createObjectURL(files[0]);
      setCropTarget({
        src: objectUrl,
        title: `Crop Photo for ${editName || "Brand"}`,
        revokeOnClose: true,
        onSave: (result) => {
          setEditImages((prev) => [...prev, result.dataUrl]);
        },
      });
      return;
    }

    const processed = await Promise.all(
      files.map((file) => compressImageClientSide(file))
    );
    setEditImages((prev) => [...prev, ...processed.map((r) => r.dataUrl)]);
  };

  const handleCropExistingBrandImage = (idx: number, imgSrc: string) => {
    setCropTarget({
      src: imgSrc,
      title: `Crop Photo #${idx + 1} — ${editName}`,
      onSave: (result) => {
        setEditImages((prev) =>
          prev.map((src, i) => (i === idx ? result.dataUrl : src))
        );
      },
    });
  };

  const handleSetEditCover = (idx: number) => {
    if (idx === 0) return;
    setEditImages((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(idx, 1);
      return [chosen, ...copy];
    });
  };

  const handleRemoveEditImage = (idx: number) => {
    setEditImages((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== idx);
    });
  };

  const saveEdit = async (id: string) => {
    if (!isAuthenticated || savingEditId) return;
    setSavingEditId(id);
    setEditError(null);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/clients/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          originalName: editOriginalName,
          companyName: editName.trim() || editOriginalName,
          category: editCategory,
          productGiven: editProduct.trim(),
          images: editImages,
        }),
      });
      const data = (await res.json()) as {
        clients?: ClientDeployment[];
        dbCount?: number;
        error?: string;
      };
      if (res.ok && Array.isArray(data.clients)) {
        setClients(data.clients);
        if (typeof data.dbCount === "number") setDbCount(data.dbCount);
        setEditingId(null);
        setEditError(null);
        setStatusMessage("Updated client in Supabase.");
      } else {
        const errText =
          data.error || `Failed to update client (HTTP ${res.status}).`;
        setEditError(errText);
        setErrorBanner(errText);
      }
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : "Network error while updating client.";
      setEditError(errText);
      setErrorBanner(errText);
    } finally {
      setSavingEditId(null);
    }
  };

  // Session check loading screen
  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB]">
        <Loader2 className="h-7 w-7 animate-spin text-[#0066FF]" />
      </div>
    );
  }

  // Server-Verified Auth Gate Screen
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7FB] px-4">
        <div className="swiss-card w-full max-w-md rounded-3xl p-8">
          <div className="flex items-center justify-between">
            <Image
              src="/assets/tapto-logo.png"
              alt="Tapto"
              width={140}
              height={48}
              className="h-9 w-auto object-contain mix-blend-multiply"
            />
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF4FC] text-[#0066FF]">
              <Lock className="h-4 w-4" />
            </span>
          </div>

          <h1 className="mt-6 text-2xl font-extrabold text-[#071324]">
            Client Portfolio Manager
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#071324]/65">
            Sign in with authorized admin credentials to manage Tapto client installations.
          </p>

          {supabaseAuthEnabled && passcodeEnabled && (
            <div className="mt-5 grid grid-cols-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setAuthMode("email")}
                className={`cursor-pointer rounded-lg py-2 transition-colors ${
                  authMode === "email"
                    ? "bg-white text-[#071324] shadow-xs"
                    : "text-slate-500"
                }`}
              >
                Admin Email
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("passcode")}
                className={`cursor-pointer rounded-lg py-2 transition-colors ${
                  authMode === "passcode"
                    ? "bg-white text-[#071324] shadow-xs"
                    : "text-slate-500"
                }`}
              >
                Passcode
              </button>
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authMode === "email" && supabaseAuthEnabled ? (
              <>
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block text-xs font-semibold text-[#071324]"
                  >
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@tapto.co.in"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm text-[#071324] outline-none focus:border-[#0066FF] focus:bg-white"
                  />
                </div>
                <div>
                  <label
                    htmlFor="admin-password"
                    className="mb-1.5 block text-xs font-semibold text-[#071324]"
                  >
                    Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm text-[#071324] outline-none focus:border-[#0066FF] focus:bg-white"
                  />
                </div>
              </>
            ) : (
              <div>
                <label
                  htmlFor="admin-passcode"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Passcode
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-sm text-[#071324] outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>
            )}

            {authError && (
              <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="swiss-btn-primary w-full cursor-pointer rounded-full py-3 text-sm font-semibold disabled:opacity-60"
            >
              {authLoading ? "Verifying..." : "Unlock Portfolio Manager"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#071324]/65 hover:text-[#0066FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Tapto Website</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB] pb-16">
      {/* Admin Header */}
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] px-3.5 py-1.5 text-xs font-semibold text-[#071324] hover:border-[#CBD5E1]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Site</span>
            </Link>
            <h1 className="text-base font-extrabold text-[#071324] sm:text-lg">
              Tapto Client Portfolio Admin
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {healthState && (
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold sm:inline-flex ${
                  healthState.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    healthState.ok ? "bg-emerald-500" : "bg-red-500"
                  }`}
                />
                <span>{healthState.ok ? "Supabase Connected" : healthState.label}</span>
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E2E8F0] px-3.5 py-1.5 text-xs font-semibold text-[#071324]/75 hover:text-[#071324]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-8 grid max-w-[1320px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Upload Client Deployment Form (Multi-image + Cropper) */}
        <section className="lg:col-span-5">
          <form
            onSubmit={handleAddClient}
            className="swiss-card rounded-3xl p-6 sm:p-7"
          >
            <h2 className="text-xl font-extrabold text-[#071324]">
              Add Client Deployment
            </h2>
            <p className="mt-1 text-xs text-[#071324]/60">
              Upload one or multiple photos for a brand, crop each frame cleanly, and publish.
            </p>

            {/* Drag-and-Drop Multi-Image Uploader */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.length) {
                  handleFilesSelected(e.dataTransfer.files);
                }
              }}
              className={`mt-5 rounded-2xl border-2 border-dashed p-4 transition-colors ${
                isDragging
                  ? "border-[#0066FF] bg-[#EEF4FC]"
                  : "border-[#CBD5E1] bg-[#F8FAFC]"
              }`}
            >
              {queuedPhotos.length > 0 ? (
                <div>
                  <div className="grid grid-cols-2 gap-3">
                    {queuedPhotos.map((photo, idx) => (
                      <div
                        key={photo.id}
                        className="group relative overflow-hidden rounded-xl border border-[#E2E8F0] bg-white p-1.5"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F4F7FB]">
                          <img
                            src={photo.dataUrl}
                            alt={`Queued upload ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute top-1.5 left-1.5 rounded-full bg-[#0066FF] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                              COVER
                            </span>
                          )}
                        </div>

                        <div className="mt-1.5 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => handleCropQueued(photo)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-[10px] font-semibold text-[#071324] hover:border-[#0066FF] hover:text-[#0066FF]"
                          >
                            <Crop className="h-3 w-3" />
                            <span>Crop</span>
                          </button>

                          <div className="flex items-center gap-1">
                            {idx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetQueuedCover(idx)}
                                title="Set as cover photo"
                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#E2E8F0] text-[#071324]/70 hover:text-[#0066FF]"
                              >
                                <Star className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveQueued(photo.id)}
                              title="Remove photo"
                              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[#E2E8F0] text-red-600 hover:bg-red-50"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 truncate font-mono text-[9px] text-[#071324]/55">
                          {photo.meta}
                        </p>
                      </div>
                    ))}
                  </div>

                  <label className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white py-2 text-xs font-semibold text-[#0066FF] hover:bg-[#EEF4FC]">
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add More Photos for This Brand</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          handleFilesSelected(e.target.files);
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              ) : (
                <label className="flex w-full cursor-pointer flex-col items-center py-5 text-center">
                  <UploadCloud className="h-8 w-8 text-[#0066FF]" />
                  <span className="mt-2 text-sm font-bold text-[#071324]">
                    Drop client photo(s) here or click to browse
                  </span>
                  <span className="mt-1 text-xs text-[#071324]/55">
                    Select 1 or multiple images • Interactive cropper &amp; auto-compression
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.length) {
                        handleFilesSelected(e.target.files);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="admin-company"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Client / Company Name *
                </label>
                <input
                  id="admin-company"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g., Play Salon Indiranagar"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm text-[#071324] outline-none focus:border-[#0066FF] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-category"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Category
                </label>
                <select
                  id="admin-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ClientDeployment["category"])
                  }
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#071324] outline-none focus:border-[#0066FF] focus:bg-white"
                >
                  {UPLOAD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-product"
                  className="mb-1.5 block text-xs font-semibold text-[#071324]"
                >
                  Product Given
                </label>
                <select
                  id="admin-product"
                  value={productGiven}
                  onChange={(e) => setProductGiven(e.target.value)}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-medium text-[#071324] outline-none focus:border-[#0066FF] focus:bg-white"
                >
                  {PRODUCT_GIVEN_OPTIONS.map((prod) => (
                    <option key={prod} value={prod}>
                      {prod}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {statusMessage && (
              <p className="mt-4 rounded-xl bg-[#EEF4FC] px-3.5 py-2 text-xs font-semibold text-[#0066FF]">
                {statusMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="swiss-btn-primary mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>
                {isSaving
                  ? "Saving..."
                  : queuedPhotos.length > 1
                    ? `Publish Brand (${queuedPhotos.length} Photos)`
                    : "Publish to Client Wall"}
              </span>
            </button>
          </form>
        </section>

        {/* Right: Live Gallery Manager (Multi-photo Edit + Crop + Reorder) */}
        <section className="lg:col-span-7">
          <div className="swiss-card rounded-3xl p-6 sm:p-7">
            {errorBanner && (
              <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                {errorBanner}
              </div>
            )}

            {dbCount === 0 && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3">
                <p className="text-xs font-semibold text-amber-900">
                  Supabase table is currently empty. Seed the default Bengaluru clients so you can edit or delete them permanently.
                </p>
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={handleSeedDefaults}
                  className="cursor-pointer rounded-full bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {isSeeding ? "Seeding..." : "Seed Default Clients to Database"}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#071324]">
                  Live Gallery Manager
                </h2>
                <p className="mt-0.5 text-xs text-[#071324]/60">
                  {clients.length} brands live • Drag handle to reorder • Click Edit to crop or add photos
                </p>
              </div>
              <Link
                href="/clients"
                className="text-xs font-semibold text-[#0066FF] hover:underline"
              >
                View Live Wall →
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {clients.map((client, idx) => {
                const isEditing = editingId === client.id;
                const brandPhotos =
                  client.images && client.images.length > 0
                    ? client.images
                    : [client.image];
                const isData = brandPhotos[0]?.startsWith("data:");

                const isBeingDragged = draggedIndex === idx;
                const isDropTarget =
                  dragOverIndex === idx &&
                  draggedIndex !== null &&
                  draggedIndex !== idx;

                return (
                  <div
                    key={client.id}
                    data-client-index={idx}
                    draggable={!isEditing}
                    onDragStart={(e) => {
                      if (isEditing) {
                        e.preventDefault();
                        return;
                      }
                      setDraggedIndex(idx);
                      setDragOverIndex(idx);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", client.id);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverIndex !== idx) {
                        setDragOverIndex(idx);
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (draggedIndex !== null) {
                        void commitReorder(draggedIndex, idx);
                      }
                    }}
                    onDragEnd={() => {
                      setDraggedIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 transition-all ${
                      isBeingDragged
                        ? "scale-[0.99] opacity-50 ring-2 ring-[#0066FF]/40"
                        : ""
                    } ${isDropTarget ? "border-t-4 border-t-[#0066FF]" : ""}`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2.5 sm:gap-3.5">
                        {!isEditing && (
                          <div
                            role="button"
                            tabIndex={0}
                            aria-label={`Drag to reorder ${client.companyName}`}
                            title="Drag to reorder"
                            onPointerDown={(e) => startTouchDrag(e, idx)}
                            className="shrink-0 touch-none cursor-grab p-1 text-slate-400 transition-colors hover:text-[#0066FF] active:cursor-grabbing"
                          >
                            <GripVertical className="h-4 w-4" />
                          </div>
                        )}
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
                          {isData ? (
                            <img
                              src={brandPhotos[0]}
                              alt={client.companyName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Image
                              src={brandPhotos[0]}
                              alt={client.companyName}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          )}
                          {brandPhotos.length > 1 && (
                            <span className="absolute right-1 bottom-1 inline-flex items-center gap-0.5 rounded-full bg-[#071324]/85 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                              <Images className="h-2.5 w-2.5" />
                              {brandPhotos.length}
                            </span>
                          )}
                        </div>

                        {isEditing ? (
                          <div className="space-y-1.5">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-bold text-[#071324]"
                            />
                            <div className="flex flex-wrap gap-1.5">
                              <select
                                value={editCategory}
                                onChange={(e) =>
                                  setEditCategory(
                                    e.target
                                      .value as ClientDeployment["category"]
                                  )
                                }
                                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1 text-[11px]"
                              >
                                {UPLOAD_CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={editProduct}
                                onChange={(e) => setEditProduct(e.target.value)}
                                className="rounded-lg border border-[#CBD5E1] bg-white px-2 py-1 text-[11px]"
                              >
                                {PRODUCT_GIVEN_OPTIONS.map((prod) => (
                                  <option key={prod} value={prod}>
                                    {prod}
                                  </option>
                                ))}
                                {!PRODUCT_GIVEN_OPTIONS.includes(
                                  editProduct as (typeof PRODUCT_GIVEN_OPTIONS)[number]
                                ) && (
                                  <option value={editProduct}>
                                    {editProduct}
                                  </option>
                                )}
                              </select>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p className="text-sm font-extrabold text-[#071324]">
                              {client.companyName}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#0066FF]">
                              {client.category}
                            </p>
                            <p className="text-xs text-[#071324]/65">
                              {client.productGiven}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Row Controls */}
                      <div className="flex items-center gap-1.5 self-end sm:self-auto">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              disabled={savingEditId === client.id}
                              onClick={() => saveEdit(client.id)}
                              title="Save changes"
                              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0066FF] px-3 text-xs font-semibold text-white disabled:opacity-60"
                            >
                              {savingEditId === client.id ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  <span>Saving...</span>
                                </>
                              ) : (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Save</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={savingEditId === client.id}
                              onClick={() => {
                                setEditingId(null);
                                setEditError(null);
                              }}
                              title="Cancel"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#071324] disabled:opacity-50"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(client)}
                              title="Edit details & manage photos"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#071324]/70 hover:text-[#0066FF]"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(client.id)}
                              title="Delete"
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Multi-Photo Manager Drawer inside Edit Mode */}
                    {isEditing && (
                      <div className="mt-3.5 border-t border-[#E2E8F0] pt-3.5">
                        {editError && (
                          <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                            {editError}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-bold text-[#071324]/75">
                            Brand Photos ({editImages.length})
                          </span>

                          <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-[11px] font-semibold text-[#0066FF] hover:bg-[#EEF4FC]">
                            <Plus className="h-3 w-3" />
                            <span>Add Photos to Brand</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files?.length) {
                                  handleAddFilesToExistingBrand(e.target.files);
                                }
                                e.target.value = "";
                              }}
                            />
                          </label>
                        </div>

                        <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {editImages.map((imgSrc, imgIdx) => (
                            <div
                              key={`${imgIdx}-${imgSrc.slice(0, 24)}`}
                              className="rounded-xl border border-[#E2E8F0] bg-white p-1.5"
                            >
                              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-[#F4F7FB]">
                                <img
                                  src={imgSrc}
                                  alt={`${editName} photo ${imgIdx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                                {imgIdx === 0 && (
                                  <span className="absolute top-1 left-1 rounded-full bg-[#0066FF] px-1.5 py-0.5 font-mono text-[8px] font-bold text-white">
                                    COVER
                                  </span>
                                )}
                              </div>

                              <div className="mt-1.5 flex items-center justify-between gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleCropExistingBrandImage(imgIdx, imgSrc)
                                  }
                                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E2E8F0] px-1.5 py-0.5 text-[10px] font-semibold text-[#071324] hover:text-[#0066FF]"
                                >
                                  <Crop className="h-2.5 w-2.5" />
                                  <span>Crop</span>
                                </button>

                                <div className="flex items-center gap-1">
                                  {imgIdx !== 0 && (
                                    <button
                                      type="button"
                                      onClick={() => handleSetEditCover(imgIdx)}
                                      title="Make cover"
                                      className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[#E2E8F0] text-[#071324]/70 hover:text-[#0066FF]"
                                    >
                                      <Star className="h-2.5 w-2.5" />
                                    </button>
                                  )}
                                  {editImages.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveEditImage(imgIdx)
                                      }
                                      title="Remove photo"
                                      className="flex h-5 w-5 cursor-pointer items-center justify-center rounded border border-[#E2E8F0] text-red-600 hover:bg-red-50"
                                    >
                                      <X className="h-2.5 w-2.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Interactive HTML5 Canvas Crop Modal */}
      {cropTarget && (
        <ImageCropModal
          src={cropTarget.src}
          title={cropTarget.title}
          onCancel={closeCropModal}
          onComplete={(result) => {
            cropTarget.onSave(result);
            closeCropModal();
          }}
        />
      )}
    </div>
  );
}

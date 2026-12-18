"use client";

import { useRef, useState } from "react";
import { preload } from "react-dom";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Modal } from "@/components/ui/modal";
import { uploadAvatar } from "@/lib/mock-api";
import { ImageCropper, type CropperHandle } from "./image-cropper";

type PhotoDialogProps = {
  /** Object URL of the picked file; null keeps the dialog closed. */
  src: string | null;
  onClose: () => void;
  onSaved: (avatarUrl: string) => void;
  onUnreadable: () => void;
};

/** Crop → upload, with the "Upload failed" fallback and retry. */
export function PhotoDialog({ src, onClose, onSaved, onUnreadable }: PhotoDialogProps) {
  const cropper = useRef<CropperHandle>(null);
  const [cropped, setCropped] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [uploading, setUploading] = useState(false);
  // "Upload failed" usually means offline, so fetch its icon before it is needed.
  preload("/icons/warning.svg", { as: "image" });

  function close() {
    setCropped(null);
    setFailed(false);
    setUploading(false);
    onClose();
  }

  async function upload(dataUrl: string) {
    setUploading(true);
    try {
      const url = await uploadAvatar(dataUrl);
      setCropped(null);
      setFailed(false);
      onSaved(url);
    } catch {
      setFailed(true);
    }
    setUploading(false);
  }

  function onSave() {
    const dataUrl = cropper.current?.crop();
    if (!dataUrl) return;
    setCropped(dataUrl);
    void upload(dataUrl);
  }

  return (
    <Modal open={!!src} onClose={close} labelledBy="photo-dialog-title" className="top">
      {/* Initial focus on the card itself, not the crop area (which would show its focus ring on open). */}
      <div
        tabIndex={-1}
        autoFocus
        className="w-[440px] max-w-full rounded-[20px] bg-white px-6 py-8 text-center font-sans shadow-[0_12px_40px_rgb(0_0_0/0.25)] outline-none [--btn-weight:500] sm:px-8"
      >
        {failed ? (
          <div key="failed" className="animate-step-in">
            <h2 id="photo-dialog-title" className="text-[22px] leading-[27px] font-bold text-heading">
              Upload failed
            </h2>
            <p className="mt-5 text-[13px] leading-[normal] text-body">Check your connection and try again.</p>
            <div className="mt-5 flex aspect-square w-full flex-col items-center justify-center rounded-[12px] bg-chip pb-[9px]">
              <span className="flex size-14 items-center justify-center rounded-full bg-white">
                <Image src="/icons/warning.svg" alt="" width={28} height={28} unoptimized />
              </span>
              <p className="mt-3.5 text-sm leading-[normal] font-medium text-heading">Upload failed</p>
            </div>
            <DialogActions
              onCancel={close}
              primaryLabel="Try Again"
              onPrimary={() => cropped && upload(cropped)}
              loading={uploading}
              className="mt-5"
            />
          </div>
        ) : (
          <div key="crop" className="animate-step-in">
            <h2 id="photo-dialog-title" className="text-[22px] leading-[27px] font-bold text-heading">
              Crop your photo
            </h2>
            <p className="mt-5 text-[13px] leading-[normal] text-body">
              For best results, use a PNG or JPG image at least 300 × 300px.
            </p>
            <div className="mt-5">
              {src && <ImageCropper ref={cropper} src={src} onError={onUnreadable} />}
            </div>
            <DialogActions
              onCancel={close}
              primaryLabel="Save Photo"
              onPrimary={onSave}
              loading={uploading}
              className="mt-5"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}

type DialogActionsProps = {
  onCancel: () => void;
  onPrimary: () => void;
  primaryLabel: string;
  loading: boolean;
  className?: string;
};

function DialogActions({ onCancel, onPrimary, primaryLabel, loading, className }: DialogActionsProps) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      <Button variant="ghost" className="flex-1" onClick={onCancel} disabled={loading}>
        Cancel
      </Button>
      <Button fit className="w-1/2 shrink-0 sm:w-[206px]" onClick={onPrimary} loading={loading}>
        {primaryLabel}
      </Button>
    </div>
  );
}

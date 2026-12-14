"use client";
import React, { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { Camera, CameraOff, QrCode, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export function QRScanner({ onVerifyToken, onScanData, defaultToken = "", title = "Scan or Verify Plant Passport QR", placeholder = "Enter plant passport token (e.g. NAI-TOM-2026-0041)", submitLabel = "Verify passport" }) {
    const [token, setToken] = useState(defaultToken);
    const [scanning, setScanning] = useState(false);
    const [cameraError, setCameraError] = useState(null);
    const videoRef = useRef(null);
    const controlsRef = useRef(null);
    const stopCamera = () => {
        controlsRef.current?.stop();
        controlsRef.current = null;
        setScanning(false);
    };
    useEffect(() => {
        return () => {
            controlsRef.current?.stop();
        };
    }, []);
    const startCamera = async () => {
        setCameraError(null);
        if (!videoRef.current)
            return;
        try {
            const reader = new BrowserMultiFormatReader();
            setScanning(true);
            const controls = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result, err) => {
                if (result) {
                    const rawText = result.getText().trim();
                    if (onScanData) {
                        setToken(rawText);
                        onScanData(rawText);
                        stopCamera();
                        return;
                    }
                    // Accept opaque token or passport path without arbitrary external redirects
                    const extracted = rawText.includes("/passport/")
                        ? rawText.split("/passport/").pop()?.split("?")[0] || rawText
                        : rawText;
                    setToken(extracted);
                    onVerifyToken(extracted);
                    stopCamera();
                }
                else if (err && err.name !== "NotFoundException") {
                    // ignore frame-level not found
                }
            });
            controlsRef.current = controls;
        }
        catch {
            setScanning(false);
            setCameraError("Camera unavailable or permission denied. Use manual passport token lookup below.");
        }
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        const cleaned = token.trim();
        if (cleaned && onScanData)
            onScanData(cleaned);
        else if (cleaned)
            onVerifyToken(cleaned);
    };
    return (<Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-[#0A5030]"/>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <Input value={token} onChange={(e) => setToken(e.target.value)} placeholder={placeholder} aria-label={placeholder}/>
          <Button type="submit" className="shrink-0">
            <Search className="h-4 w-4"/>
            {submitLabel}
          </Button>
          <Button type="button" variant={scanning ? "destructive" : "secondary"} onClick={() => (scanning ? stopCamera() : void startCamera())} className="shrink-0">
            {scanning ? (<>
                <CameraOff className="h-4 w-4"/>
                Stop camera
              </>) : (<>
                <Camera className="h-4 w-4"/>
                Camera scan
              </>)}
          </Button>
        </form>

        {cameraError && (<p className="rounded-[8px] border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {cameraError}
          </p>)}

        <div className={`overflow-hidden rounded-[10px] border border-[#E2E8E3] bg-[#063820] ${scanning ? "block" : "hidden"}`}>
          <video ref={videoRef} className="h-64 w-full object-cover" muted playsInline/>
        </div>
      </CardContent>
    </Card>);
}

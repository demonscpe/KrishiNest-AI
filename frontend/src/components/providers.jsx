"use client";
import React, { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "framer-motion";
import { makeQueryClient } from "@/lib/query-client";
import { LanguageProvider } from "@/features/i18n/language-context";
import { AuthProvider } from "@/features/auth/auth-context";
export function Providers({ children }) {
    const [queryClient] = useState(() => makeQueryClient());
    return (<QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <LanguageProvider>
          <AuthProvider>{children}</AuthProvider>
        </LanguageProvider>
      </MotionConfig>
    </QueryClientProvider>);
}

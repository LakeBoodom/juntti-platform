"use client";
// Juuri pelatun kierroksen asetus (koko, taso tai aihe), jonka vain selain tietää: saman asetuksen ehdokas avataan ensin.
import { createContext } from "react";
export const SeuraavaEnsin = createContext<string | null>(null);

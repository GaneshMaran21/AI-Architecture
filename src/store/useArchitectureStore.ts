"use client";

import { create } from "zustand";
import type { ArchitectureId, ArchitectureNode, HybridBranch } from "@/lib/architectures";

interface ArchitectureStore {
  activeArchitecture: ArchitectureId;
  selectedNode: ArchitectureNode | null;
  activeNodeIds: string[];
  activeEdgeIds: string[];
  highlightedBranch: HybridBranch;
  isFlowPlaying: boolean;
  flowProgress: number;
  lastQuestion: string;
  routeReason: string;
  presentationMode: boolean;
  presentationIndex: number;
  panelOpen: boolean;

  setArchitecture: (id: ArchitectureId) => void;
  selectNode: (node: ArchitectureNode | null) => void;
  setPanelOpen: (open: boolean) => void;
  setActiveNodes: (ids: string[]) => void;
  setActiveEdges: (ids: string[]) => void;
  setHighlightedBranch: (branch: HybridBranch) => void;
  setFlowPlaying: (playing: boolean) => void;
  setFlowProgress: (n: number) => void;
  setQuestion: (q: string, reason?: string) => void;
  setPresentationMode: (on: boolean) => void;
  setPresentationIndex: (i: number) => void;
  resetFlow: () => void;
}

export const useArchitectureStore = create<ArchitectureStore>((set) => ({
  activeArchitecture: "hybrid",
  selectedNode: null,
  activeNodeIds: [],
  activeEdgeIds: [],
  highlightedBranch: "all",
  isFlowPlaying: false,
  flowProgress: 0,
  lastQuestion: "",
  routeReason: "",
  presentationMode: false,
  presentationIndex: 0,
  panelOpen: false,

  setArchitecture: (id) =>
    set({
      activeArchitecture: id,
      selectedNode: null,
      panelOpen: false,
      activeNodeIds: [],
      activeEdgeIds: [],
      flowProgress: 0,
      highlightedBranch: "all",
    }),

  selectNode: (node) =>
    set({
      selectedNode: node,
      panelOpen: !!node,
    }),

  setPanelOpen: (open) =>
    set((s) => ({
      panelOpen: open,
      selectedNode: open ? s.selectedNode : null,
    })),

  setActiveNodes: (ids) => set({ activeNodeIds: ids }),
  setActiveEdges: (ids) => set({ activeEdgeIds: ids }),
  setHighlightedBranch: (branch) => set({ highlightedBranch: branch }),
  setFlowPlaying: (playing) => set({ isFlowPlaying: playing }),
  setFlowProgress: (n) => set({ flowProgress: n }),
  setQuestion: (q, reason = "") => set({ lastQuestion: q, routeReason: reason }),
  setPresentationMode: (on) => set({ presentationMode: on }),
  setPresentationIndex: (i) => set({ presentationIndex: i }),
  resetFlow: () =>
    set({
      activeNodeIds: [],
      activeEdgeIds: [],
      flowProgress: 0,
      isFlowPlaying: false,
      highlightedBranch: "all",
    }),
}));

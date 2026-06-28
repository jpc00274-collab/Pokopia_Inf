import React, { useState } from "react";
import { Pokemon } from "@/types/pokemon";
import { getTypeBadgeStyle } from "./PokedexTab";
import { Trophy, CheckCircle, Circle, ArrowUpRight, Flame, Layers } from "lucide-react";

interface CollectionTabProps {
  pokemonList: Pokemon[];
  onToggleChecked: (id: number) => void;
}

export default function CollectionTab({ pokemonList, onToggleChecked }: CollectionTabProps) {
  const [filterMode, setFilterMode] = useState<"all" | "collected" | "missing">("all");

  const total = 308;
  const collectedCount = pokemonList.filter((p) => p.checked).length;
  const missingCount = total - collectedCount;
  const percentage = total > 0 ? Math.round((collectedCount / total) * 100) : 0;

  // Filter pokemon list based on toggle mode
  const filteredList = pokemonList.filter((p) => {
    if (filterMode === "collected") return p.checked;
    if (filterMode === "missing") return !p.checked;
    return true;
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full bg-slate-50">
      {/* Dashboard Top Section */}
      <div className="p-4 bg-white border-b border-slate-100 shrink-0 flex flex-col gap-4">
        {/* Title and Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="text-amber-500" size={20} />
            <h2 className="text-base font-bold text-slate-800">모험 도감 수집 대시보드</h2>
          </div>
          <span className="text-xs bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
            버전 1.1.0
          </span>
        </div>

        {/* Circular / Semi-circular styling like progress bar */}
        <div className="bg-gradient-to-r from-pokopia-purple to-indigo-600 text-white rounded-2xl p-5 shadow-md relative overflow-hidden">
          {/* Subtle decoration background bubbles */}
          <div className="absolute -right-8 -bottom-8 w-28 h-28 bg-white/10 rounded-full blur-xl" />
          <div className="absolute right-12 -top-6 w-16 h-16 bg-white/10 rounded-full blur-lg" />

          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1 z-10">
              <span className="text-xs text-pokopia-light font-medium uppercase tracking-wider">
                전체 완성도
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight font-mono">{percentage}</span>
                <span className="text-xl font-bold">%</span>
              </div>
            </div>
            
            {/* Counts display */}
            <div className="flex flex-col text-right text-xs gap-1 font-medium z-10 text-indigo-100">
              <div className="flex items-center gap-1.5 justify-end">
                <CheckCircle size={12} className="text-white" />
                <span>수집: <b>{collectedCount}</b> / {total}</span>
              </div>
              <div className="flex items-center gap-1.5 justify-end">
                <Circle size={12} className="text-white/70" />
                <span>미수집: <b>{missingCount}</b>마리</span>
              </div>
            </div>
          </div>

          {/* Visual progress bar bar */}
          <div className="mt-4 w-full bg-black/20 h-2.5 rounded-full overflow-hidden z-10 relative">
            <div
              className="bg-white h-full rounded-full transition-all duration-700 ease-out"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        {/* Filter buttons */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => setFilterMode("all")}
            className={`py-2 px-1 text-xs font-bold rounded-xl border flex flex-col items-center gap-0.5 transition-all ${
              filterMode === "all"
                ? "bg-slate-800 border-slate-800 text-white shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Layers size={14} />
            <span>전체 ({total})</span>
          </button>
          <button
            onClick={() => setFilterMode("collected")}
            className={`py-2 px-1 text-xs font-bold rounded-xl border flex flex-col items-center gap-0.5 transition-all ${
              filterMode === "collected"
                ? "bg-pokopia-purple border-pokopia-purple text-white shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Flame size={14} />
            <span>수집 완료 ({collectedCount})</span>
          </button>
          <button
            onClick={() => setFilterMode("missing")}
            className={`py-2 px-1 text-xs font-bold rounded-xl border flex flex-col items-center gap-0.5 transition-all ${
              filterMode === "missing"
                ? "bg-slate-400 border-slate-400 text-white shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            <ArrowUpRight size={14} />
            <span>미수집 ({missingCount})</span>
          </button>
        </div>
      </div>

      {/* Grid of Pokemon */}
      <div className="flex-1 overflow-y-auto p-4 no-scrollbar">
        {filteredList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <CheckCircle size={40} className="mb-2 stroke-1" />
            <p className="text-sm">수집 필터 결과가 비어 있습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-12">
            {filteredList.map((pokemon) => {
              const mainType = pokemon.type[0];
              const badgeStyle = getTypeBadgeStyle(mainType);

              return (
                <div
                  key={pokemon.id}
                  onClick={() => onToggleChecked(pokemon.id)}
                  className={`p-3 bg-white border rounded-2xl shadow-sm cursor-pointer transition-all duration-300 flex items-center justify-between select-none ${
                    pokemon.checked
                      ? "border-pokopia-purple bg-pokopia-purple/5"
                      : "border-slate-200 opacity-60 grayscale-[0.8] hover:grayscale-[0.3] hover:opacity-90"
                  } hover:scale-[1.02] hover:shadow`}
                >
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-slate-400">
                      #{pokemon.id.toString().padStart(3, "0")}
                    </span>
                    <span className="font-bold text-slate-800 text-sm tracking-tight leading-tight">
                      {pokemon.name_ko}
                    </span>
                  </div>

                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                      pokemon.checked
                        ? "bg-pokopia-purple border-pokopia-purple text-white shadow-sm"
                        : "border-slate-300 bg-slate-50 text-transparent"
                    }`}
                  >
                    <CheckCircle size={14} strokeWidth={2.5} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

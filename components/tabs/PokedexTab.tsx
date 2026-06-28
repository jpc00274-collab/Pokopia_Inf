import React, { useState, useTransition } from "react";
import { Pokemon } from "@/types/pokemon";
import { getChosung, isChosungOnly } from "@/utils/chosung";
import { Search, Camera, Check, RotateCcw, AlertCircle, Loader2 } from "lucide-react";

interface PokedexTabProps {
  pokemonList: Pokemon[];
  onToggleChecked: (id: number) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

// Helper to get styling based on first type
export const getTypeBadgeStyle = (type: string) => {
  const styles: Record<string, { bg: string; text: string; border: string }> = {
    풀: { bg: "bg-emerald-500/10", text: "text-emerald-500", border: "border-emerald-500/30" },
    독: { bg: "bg-purple-500/10", text: "text-purple-500", border: "border-purple-500/30" },
    불꽃: { bg: "bg-rose-500/10", text: "text-rose-500", border: "border-rose-500/30" },
    물: { bg: "bg-blue-500/10", text: "text-blue-500", border: "border-blue-500/30" },
    비행: { bg: "bg-sky-400/10", text: "text-sky-400", border: "border-sky-400/30" },
    벌레: { bg: "bg-lime-500/10", text: "text-lime-500", border: "border-lime-500/30" },
    노말: { bg: "bg-slate-400/10", text: "text-slate-400", border: "border-slate-400/30" },
    에스퍼: { bg: "bg-pink-500/10", text: "text-pink-500", border: "border-pink-500/30" },
    전기: { bg: "bg-amber-400/10", text: "text-amber-400", border: "border-amber-400/30" },
    땅: { bg: "bg-amber-700/10", text: "text-amber-700", border: "border-amber-700/30" },
    바위: { bg: "bg-stone-500/10", text: "text-stone-500", border: "border-stone-500/30" },
    강철: { bg: "bg-cyan-600/10", text: "text-cyan-600", border: "border-cyan-600/30" },
    얼음: { bg: "bg-sky-200/20", text: "text-sky-400", border: "border-sky-200/40" },
    고스트: { bg: "bg-indigo-600/10", text: "text-indigo-400", border: "border-indigo-600/30" },
    악: { bg: "bg-neutral-800/10", text: "text-neutral-500", border: "border-neutral-800/30" },
    드래곤: { bg: "bg-violet-600/10", text: "text-violet-500", border: "border-violet-600/30" },
    격투: { bg: "bg-orange-600/10", text: "text-orange-500", border: "border-orange-600/30" },
    페어리: { bg: "bg-fuchsia-400/10", text: "text-fuchsia-400", border: "border-fuchsia-400/30" },
  };

  return styles[type] || { bg: "bg-slate-500/10", text: "text-slate-500", border: "border-slate-500/30" };
};

export default function PokedexTab({
  pokemonList,
  onToggleChecked,
  searchQuery,
  setSearchQuery,
}: PokedexTabProps) {
  const [isPending, startTransition] = useTransition();
  const [analyzing, setAnalyzing] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter logic: normal search & chosung search integration
  const filteredList = pokemonList.filter((pokemon) => {
    if (!searchQuery) return true;
    const cleanQuery = searchQuery.trim().toLowerCase();

    if (isChosungOnly(cleanQuery)) {
      const chosungName = getChosung(pokemon.name_ko);
      return chosungName.includes(cleanQuery);
    } else {
      return (
        pokemon.name_ko.toLowerCase().includes(cleanQuery) ||
        pokemon.id.toString() === cleanQuery
      );
    }
  });

  // Handle image upload and calling Vision API
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzing(true);
    setResultMessage(null);
    setErrorMsg(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Img = reader.result as string;

        try {
          const res = await fetch("/api/vision", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: base64Img }),
          });

          if (!res.ok) {
            throw new Error("비전 식별 API 호출 실패");
          }

          const data = await res.json();
          if (data.pokemonId) {
            const matchedPokemon = pokemonList.find((p) => p.id === data.pokemonId);
            if (matchedPokemon) {
              setResultMessage(`[식별 성공] 포켓몬: ${matchedPokemon.name_ko} (No.${matchedPokemon.id})`);
              // Automatically check if not checked
              if (!matchedPokemon.checked) {
                onToggleChecked(matchedPokemon.id);
              }
            } else {
              setResultMessage("인식은 되었으나 도감에 없는 번호입니다.");
            }
          } else {
            setErrorMsg(data.error || "포켓몬을 식별하지 못했습니다. 스크린샷을 다시 찍어주세요.");
          }
        } catch (err: any) {
          setErrorMsg(err.message || "서버 통신 오류가 발생했습니다.");
        } finally {
          setAnalyzing(false);
        }
      };
    } catch (err: any) {
      setErrorMsg("이미지 파일을 처리하는 도중 오류가 발생했습니다.");
      setAnalyzing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      {/* Top Search & Upload Controls */}
      <div className="p-4 bg-white border-b border-slate-100 flex flex-col gap-3 shrink-0">
        <div className="relative flex items-center">
          <span className="absolute left-3 text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="포켓몬 이름 또는 번호 검색 (초성 가능)"
            className="w-full pl-10 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pokopia-purple focus:border-transparent transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-12 text-slate-400 hover:text-slate-600 transition-colors p-1"
            >
              <RotateCcw size={14} />
            </button>
          )}
          
          {/* Screenshot Camera Upload */}
          <label className="absolute right-2 flex items-center justify-center p-2 bg-pokopia-purple hover:bg-pokopia-dark text-white rounded-lg cursor-pointer transition-all shadow-md active:scale-95">
            <Camera size={16} />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
              disabled={analyzing}
            />
          </label>
        </div>

        {/* Vision API Response Feedback */}
        {analyzing && (
          <div className="flex items-center gap-2 p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-700 animate-pulse">
            <Loader2 size={14} className="animate-spin" />
            <span>이미지를 정밀 식별 분석 중입니다...</span>
          </div>
        )}

        {resultMessage && (
          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800">
            <Check size={14} className="text-emerald-500" />
            <span>{resultMessage} - 도감 수집 상태가 변경되었습니다.</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800">
            <AlertCircle size={14} className="text-rose-500" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Pokedex Cards Grid */}
      <div className="flex-1 overflow-y-auto p-4 no-scrollbar bg-slate-50">
        {filteredList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <AlertCircle size={40} className="mb-2 stroke-1" />
            <p className="text-sm">검색 결과에 맞는 포켓몬이 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-8">
            {filteredList.map((pokemon) => {
              const mainType = pokemon.type[0];
              const badgeStyle = getTypeBadgeStyle(mainType);

              return (
                <div
                  key={pokemon.id}
                  onClick={() => onToggleChecked(pokemon.id)}
                  className={`relative p-3.5 bg-white border rounded-2xl shadow-sm transition-all duration-300 cursor-pointer select-none group flex flex-col justify-between h-36 ${
                    pokemon.checked
                      ? "border-pokopia-purple bg-gradient-to-br from-white to-pokopia-purple/5 ring-1 ring-pokopia-purple/20 scale-[1.01]"
                      : "border-slate-200 grayscale-[0.8] opacity-75 hover:grayscale-[0.2] hover:opacity-95"
                  } hover:shadow-md hover:scale-[1.02] active:scale-[0.99]`}
                >
                  {/* Card Header: Number & Checked Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 group-hover:text-slate-500 transition-colors">
                      No.{pokemon.id.toString().padStart(3, "0")}
                    </span>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                        pokemon.checked
                          ? "bg-pokopia-purple border-pokopia-purple text-white scale-110 shadow-sm"
                          : "border-slate-300 bg-slate-50 text-transparent"
                      }`}
                    >
                      <Check size={12} strokeWidth={3} />
                    </div>
                  </div>

                  {/* Card Body: Name */}
                  <div className="my-2">
                    <h3 className="font-bold text-base text-slate-800 tracking-tight group-hover:text-pokopia-dark transition-colors">
                      {pokemon.name_ko}
                    </h3>
                  </div>

                  {/* Card Footer: Type Badges */}
                  <div className="flex flex-wrap gap-1">
                    {pokemon.type.map((t, idx) => {
                      const specificStyle = getTypeBadgeStyle(t);
                      return (
                        <span
                          key={idx}
                          className={`text-[10px] font-medium px-2 py-0.5 border rounded-full ${specificStyle.bg} ${specificStyle.text} ${specificStyle.border}`}
                        >
                          {t}
                        </span>
                      );
                    })}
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

import React, { useState } from "react";
import { Pokemon } from "@/types/pokemon";
import { getTypeBadgeStyle } from "./PokedexTab";
import { Search, Heart, Sparkles, AlertCircle } from "lucide-react";
import { getChosung, isChosungOnly } from "@/utils/chosung";

interface GrowthTabProps {
  pokemonList: Pokemon[];
}

export default function GrowthTab({ pokemonList }: GrowthTabProps) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string | null>(null);

  // Available unique types for filtering
  const allTypes = ["풀", "독", "불꽃", "물", "비행", "벌레", "노말", "에스퍼", "전기", "땅", "바위", "강철", "얼음", "고스트", "악", "드래곤", "격투", "페어리"];

  const filteredList = pokemonList.filter((p) => {
    // Type Filter
    if (typeFilter && !p.type.includes(typeFilter)) return false;

    // Search Query
    if (!query) return true;
    const cleanQuery = query.trim().toLowerCase();

    if (isChosungOnly(cleanQuery)) {
      return getChosung(p.name_ko).includes(cleanQuery);
    } else {
      return p.name_ko.toLowerCase().includes(cleanQuery) || p.id.toString() === cleanQuery;
    }
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full">
      {/* Search and Filters */}
      <div className="p-4 bg-white border-b border-slate-100 flex flex-col gap-3 shrink-0">
        <div className="relative flex items-center">
          <span className="absolute left-3 text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="포켓몬 이름으로 육성 팁 검색..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pokopia-purple focus:border-transparent transition-all"
          />
        </div>

        {/* Type Badge Filters Horizontal Scroll */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4">
          <button
            onClick={() => setTypeFilter(null)}
            className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all shrink-0 ${
              typeFilter === null
                ? "bg-pokopia-purple border-pokopia-purple text-white shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            전체
          </button>
          {allTypes.map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1 text-xs font-semibold rounded-full border transition-all shrink-0 ${
                typeFilter === t
                  ? "bg-pokopia-purple border-pokopia-purple text-white shadow-sm"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Growth Tips List */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 no-scrollbar">
        {filteredList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <AlertCircle size={40} className="mb-2 stroke-1" />
            <p className="text-sm">해당 포켓몬의 육성 팁이 없습니다.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 pb-12">
            {filteredList.map((pokemon) => {
              const mainType = pokemon.type[0];
              const badgeStyle = getTypeBadgeStyle(mainType);

              // Extract intimacy & growth tips from string
              // Structure: [친밀도 상승] xxx [육성 팁] yyy
              let intimacyTip = "";
              let growthTip = "";
              const matchIntimacy = pokemon.core_tip.match(/\[친밀도 상승\](.*?)(?=\[육성 팁\]|$)/);
              const matchGrowth = pokemon.core_tip.match(/\[육성 팁\](.*)/);
              
              if (matchIntimacy) intimacyTip = matchIntimacy[1].trim();
              if (matchGrowth) growthTip = matchGrowth[1].trim();

              // Fallback if regex fails
              if (!intimacyTip && !growthTip) {
                intimacyTip = pokemon.core_tip;
              }

              return (
                <div
                  key={pokemon.id}
                  className={`p-4 bg-white border border-slate-200 rounded-2xl shadow-sm transition-all duration-300 ${
                    pokemon.checked
                      ? "border-l-4 border-l-pokopia-purple shadow-sm"
                      : "opacity-75"
                  }`}
                >
                  {/* Header: Name, No, Checkbadge */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400 font-mono">
                        No.{pokemon.id.toString().padStart(3, "0")}
                      </span>
                      <h3 className="font-bold text-slate-800 text-sm">
                        {pokemon.name_ko}
                      </h3>
                      {pokemon.type.map((t, i) => {
                        const style = getTypeBadgeStyle(t);
                        return (
                          <span
                            key={i}
                            className={`text-[9px] px-1.5 py-0.2 border rounded ${style.bg} ${style.text} ${style.border}`}
                          >
                            {t}
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          pokemon.checked
                            ? "bg-pokopia-light text-pokopia-dark"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        {pokemon.checked ? "보유 중" : "미보유"}
                      </span>
                    </div>
                  </div>

                  {/* Tips details */}
                  <div className="flex flex-col gap-2.5">
                    {/* Intimacy tip */}
                    <div className="flex gap-2">
                      <div className="mt-0.5 text-rose-400 shrink-0">
                        <Heart size={14} fill="currentColor" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider">
                          친밀도 상승 조건
                        </span>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">
                          {intimacyTip}
                        </p>
                      </div>
                    </div>

                    {/* Growth/Work tip */}
                    <div className="flex gap-2">
                      <div className="mt-0.5 text-pokopia-purple shrink-0">
                        <Sparkles size={14} fill="currentColor" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-pokopia-purple uppercase tracking-wider">
                          마을 개척 & 육성 팁
                        </span>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">
                          {growthTip}
                        </p>
                      </div>
                    </div>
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

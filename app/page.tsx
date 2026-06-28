"use"
"use client";

import React, { useState, useEffect } from "react";
import { Pokemon } from "@/types/pokemon";
import PokedexTab from "@/components/tabs/PokedexTab";
import GrowthTab from "@/components/tabs/GrowthTab";
import HabitatTab from "@/components/tabs/HabitatTab";
import CollectionTab from "@/components/tabs/CollectionTab";
import { BookOpen, Sparkles, Home, Trophy } from "lucide-react";

type Tab = "pokedex" | "growth" | "habitat" | "collection";

export default function HomeApp() {
  const [activeTab, setActiveTab] = useState<Tab>("pokedex");
  const [pokemonList, setPokemonList] = useState<Pokemon[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Initialize data from localstorage or fetch pokemon.json
  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/data/pokemon.json");
        if (!response.ok) {
          throw new Error("포켓몬 데이터 로드 실패");
        }
        const data: Pokemon[] = await response.json();

        // Load checked statuses from localStorage with window checks
        const storedCheckedIdsJson = typeof window !== "undefined" ? localStorage.getItem("pokopia_checked_ids") : null;
        if (storedCheckedIdsJson) {
          const checkedIds: number[] = JSON.parse(storedCheckedIdsJson);
          const mappedData = data.map((pokemon) => ({
            ...pokemon,
            checked: checkedIds.includes(pokemon.id),
          }));
          setPokemonList(mappedData);
        } else {
          setPokemonList(data);
        }
      } catch (err) {
        console.error("데이터 로딩 중 오류 발생:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Sync checklist status toggles to LocalStorage
  const handleToggleChecked = (id: number) => {
    setPokemonList((prevList) => {
      const updated = prevList.map((pokemon) =>
        pokemon.id === id ? { ...pokemon, checked: !pokemon.checked } : pokemon
      );

      // Extract only checked ids and save to localStorage
      const checkedIds = updated.filter((p) => p.checked).map((p) => p.id);
      if (typeof window !== "undefined") {
        localStorage.setItem("pokopia_checked_ids", JSON.stringify(checkedIds));
      }

      return updated;
    });
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-900 text-white gap-3">
        <div className="w-10 h-10 border-4 border-pokopia-purple border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-medium text-slate-300">포코피아 도감 데이터 로드 중...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 relative overflow-hidden">
      {/* Header Bar */}
      <header className="px-4 py-3.5 bg-gradient-to-r from-pokopia-dark to-pokopia-purple text-white shadow-sm shrink-0 flex items-center justify-between z-10">
        <div className="flex flex-col">
          <h1 className="text-base font-extrabold tracking-tight font-sans">
            POKOPIA <span className="text-pokopia-light font-medium">통합 도감</span>
          </h1>
          <span className="text-[10px] text-pokopia-light font-semibold -mt-0.5 tracking-wider uppercase">
            Utopia Companion App
          </span>
        </div>
        
        {/* Total Progress Badge */}
        <div className="bg-white/10 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold border border-white/15">
          수집율: {Math.round((pokemonList.filter((p) => p.checked).length / 308) * 100)}%
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === "pokedex" && (
          <PokedexTab
            pokemonList={pokemonList}
            onToggleChecked={handleToggleChecked}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}
        {activeTab === "growth" && <GrowthTab pokemonList={pokemonList} />}
        {activeTab === "habitat" && <HabitatTab pokemonList={pokemonList} />}
        {activeTab === "collection" && (
          <CollectionTab pokemonList={pokemonList} onToggleChecked={handleToggleChecked} />
        )}
      </main>

      {/* Bottom Sticky Tab Bar */}
      <nav className="h-16 shrink-0 bg-white border-t border-slate-100 flex items-center justify-around z-20 px-2 shadow-inner">
        {/* Tab 1: Pokedex */}
        <button
          onClick={() => setActiveTab("pokedex")}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition-colors gap-0.5 select-none ${
            activeTab === "pokedex"
              ? "text-pokopia-purple font-semibold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <BookOpen size={20} fill={activeTab === "pokedex" ? "currentColor" : "none"} className="transition-all" />
          <span className="text-[10px] tracking-tight">도감</span>
        </button>

        {/* Tab 2: Growth */}
        <button
          onClick={() => setActiveTab("growth")}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition-colors gap-0.5 select-none ${
            activeTab === "growth"
              ? "text-pokopia-purple font-semibold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <Sparkles size={20} fill={activeTab === "growth" ? "currentColor" : "none"} className="transition-all" />
          <span className="text-[10px] tracking-tight">육성</span>
        </button>

        {/* Tab 3: Habitat */}
        <button
          onClick={() => setActiveTab("habitat")}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition-colors gap-0.5 select-none ${
            activeTab === "habitat"
              ? "text-pokopia-purple font-semibold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <Home size={20} fill={activeTab === "habitat" ? "currentColor" : "none"} className="transition-all" />
          <span className="text-[10px] tracking-tight">서식지</span>
        </button>

        {/* Tab 4: Collection */}
        <button
          onClick={() => setActiveTab("collection")}
          className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition-colors gap-0.5 select-none ${
            activeTab === "collection"
              ? "text-pokopia-purple font-semibold"
              : "text-slate-400 hover:text-slate-600"
          }`}
        >
          <Trophy size={20} fill={activeTab === "collection" ? "currentColor" : "none"} className="transition-all" />
          <span className="text-[10px] tracking-tight">대시보드</span>
        </button>
      </nav>
    </div>
  );
}

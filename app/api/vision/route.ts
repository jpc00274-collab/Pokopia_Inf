import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface PokemonData {
  id: number;
  name_ko: string;
  type: string[];
}

export async function POST(request: Request) {
  try {
    const { image } = await request.json();
    if (!image) {
      return NextResponse.json({ error: "이미지 데이터가 제공되지 않았습니다." }, { status: 400 });
    }

    // Load pokemon list from data file to match names
    const jsonPath = path.join(process.cwd(), "public", "data", "pokemon.json");
    let pokemonList: PokemonData[] = [];
    
    if (fs.existsSync(jsonPath)) {
      const fileContent = fs.readFileSync(jsonPath, "utf8");
      pokemonList = JSON.parse(fileContent);
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey) {
      // 1. Base64 formatting for vision request
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");

      // 2. OpenAI GPT-4o-mini request for image classification
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "이 스크린샷 이미지 속에서 캡처된 핵심 포켓몬의 이름을 판별해줘. 결과는 오직 JSON 객체 한 개 형태로만 돌려줘. 예시: { \"pokemon\": \"피카츄\" } 또는 { \"pokemon\": \"Pikachu\" }"
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Data}`
                  }
                }
              ]
            }
          ],
          response_format: { type: "json_object" }
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI Vision API error: ${response.statusText}`);
      }

      const result = await response.json();
      const assistantMessage = result.choices[0]?.message?.content;
      
      if (assistantMessage) {
        const parsed = JSON.parse(assistantMessage);
        const nameToMatch = (parsed.pokemon || "").trim().toLowerCase();

        if (nameToMatch) {
          // Find matching pokemon in our 308 list
          // Try Korean name match, then English fallback check if we can infer
          const matched = pokemonList.find(
            (p) => p.name_ko.toLowerCase() === nameToMatch
          );

          if (matched) {
            return NextResponse.json({ pokemonId: matched.id });
          }
        }
      }
      
      return NextResponse.json({ error: "이미지 속 포켓몬을 식별해 매칭하지 못했습니다." });
    } else {
      // SIMULATION MODE (When API Key is missing for local development & review)
      // We perform a simulated search check based on image size/attributes
      // to select a realistic pokemon (e.g. Bulbasaur #1, Pikachu #79, Mew #300, Jirachi #305, etc.)
      const length = image.length;
      
      // Determine simulated target based on base64 length remainder
      // Let's choose common test pokemons
      const testPool = [1, 4, 7, 47, 79, 108, 300, 305, 306];
      const targetId = testPool[length % testPool.length];
      
      const matched = pokemonList.find((p) => p.id === targetId);

      // Simulate a small network latency
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (matched) {
        return NextResponse.json({
          pokemonId: matched.id,
          simulated: true,
          message: "API Key가 설정되어 있지 않아 모의 테스트 결과로 대체합니다."
        });
      }

      return NextResponse.json({ error: "포켓몬 매칭에 실패했습니다." });
    }
  } catch (err: any) {
    console.error("Vision Route error:", err);
    return NextResponse.json({ error: err.message || "서버 연동 도중 오류 발생" }, { status: 500 });
  }
}

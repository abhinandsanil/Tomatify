"use client";

import React, { useState } from "react";
import { useRoot } from "@/components/root-provider";
import { Search, Info, Activity, AlertTriangle, ShieldCheck, Leaf, FlaskConical } from "lucide-react";

// Local database of tomato diseases (corresponds to backend categories)
const DISEASE_DATABASE = [
  {
    name: "Tomato Bacterial Spot",
    description: "A common bacterial infection causing dark, scabby lesions on leaves and fruit, often leading to severe leaf drop in wet seasons.",
    symptoms: "Small, dark, water-soaked spots with yellow halos on leaves; scabby dark blemishes on fruits.",
    causes: "Xanthomonas campestris pv. vesicatoria bacteria, spread via seed contamination, high humidity, and splashing rain.",
    organic: "Copper octanoate sprays, biological agents (Bacillus subtilis), and hot water seed treatment.",
    chemical: "Copper hydroxide (Kocide) mixed with Mancozeb spray.",
    prevention: "Use certified disease-free seeds, practice 2-year crop rotation, and avoid overhead irrigation."
  },
  {
    name: "Tomato Early Blight",
    description: "A very common fungal disease starting on older lower foliage, producing dry concentric ring patterns resembling targets.",
    symptoms: "Concentric brown target-like ring spots on lower leaves, yellowing margins, and stem lesions.",
    causes: "Alternaria solani fungus, surviving in crop residues and spreading via wind and water splashing.",
    organic: "Copper soaps, Bacillus amyloliquefaciens foliar sprays, and organic mulching.",
    chemical: "Chlorothalonil (Bravo) or Mancozeb sprays applied preventatively.",
    prevention: "Prune lower branches up to 12 inches, mulch base soil, stake plants, and rotate crops."
  },
  {
    name: "Tomato Late Blight",
    description: "An extremely aggressive oomycete pathogen that thrives in cool, damp weather, capable of killing entire plants within days.",
    symptoms: "Large, oily water-soaked patches on leaves, white velvety fuzz on leaf undersides, large brown firm spots on fruit.",
    causes: "Phytophthora infestans oomycete, wind-borne spores traveling long distances during cool moist spells.",
    organic: "Immediate destruction of infected crops, copper sulfate sprays before rain events.",
    chemical: "Metalaxyl-M (Ridomil Gold) or Cymoxanil (Curzate) systemic sprays.",
    prevention: "Keep foliage dry, plant late blight resistant varieties, and avoid growing near potato fields."
  },
  {
    name: "Tomato Leaf Mold",
    description: "A fungal infection primarily affecting greenhouse tomatoes with limited air circulation and persistent humidity.",
    symptoms: "Pale green-yellow spots on upper leaf surface, olive-green to purple fuzzy fungal growth on corresponding undersides.",
    causes: "Passalora fulva fungus, triggered by humidity exceeding 85% in closed environments.",
    organic: "Baking soda and neem oil sprays, biological compost teas.",
    chemical: "Difenoconazole (Score) or Chlorothalonil sprays.",
    prevention: "Increase greenhouse ventilation, select resistant cultivars, and widen plant spacing."
  },
  {
    name: "Tomato Septoria Leaf Spot",
    description: "One of the most destructive foliar fungal diseases of tomatoes, causing rapid defoliation starting from the ground up.",
    symptoms: "Numerous tiny circular grey spots with dark brown margins and small black speck centers on lower leaves.",
    causes: "Septoria lycopersici fungus, splashing onto leaves from soil spores during rainy periods.",
    organic: "Copper-based fungicides, heavy mulching to block soil spores.",
    chemical: "Chlorothalonil, Mancozeb, or Cabrio fungicides.",
    prevention: "Mulch soil thoroughly, practice crop rotation, prune lower foliage, and keep weeds controlled."
  },
  {
    name: "Tomato Yellow Leaf Curl Virus",
    description: "A devastating whitefly-transmitted virus causing severe leaf curling, chlorosis, and total crop stunting.",
    symptoms: "Upward and inward cupping of tiny leaves, bright yellow margins, thick leathery leaf texture, complete flower drop.",
    causes: "TYLC Virus transmitted exclusively by Silverleaf Whiteflies (Bemisia tabaci).",
    organic: "Insecticidal soaps, neem oil to suppress whitefly nymphs, yellow sticky traps, and insect netting.",
    chemical: "Systemic insecticides like Imidacloprid (Confidor) to control whitefly vectors.",
    prevention: "Plant virus-resistant cultivars, immediately bag and destroy infected plants, control weeds."
  },
  {
    name: "Tomato Mosaic Virus",
    description: "A highly persistent and infectious virus that spreads mechanically, causing leaf mottling and woodiness in fruits.",
    symptoms: "Green and yellow mosaic patterns on leaves, shoe-string or fern-like leaf distortions, internal fruit browning.",
    causes: "Tomato Mosaic Virus, spread through hands, pruning shears, stakes, or contaminated seeds.",
    organic: "No cure. Uproot infected crops. Soak pruning tools in non-fat dry milk solution to deactivate virus.",
    chemical: "None. Chemical treatments are ineffective against viruses.",
    prevention: "Purchase certified virus-free seed, sanitize hands (especially smokers), disinfect stakes."
  },
  {
    name: "Tomato Healthy",
    description: "Optimal leaf health displaying balanced agronomy and active photosynthetic functionality.",
    symptoms: "Uniform green color, flat normal leaf structures, strong stems, active blossom set.",
    causes: "Excellent crop management, proper irrigation, balanced nutrition, and disease-free ecosystem.",
    organic: "Apply regular compost teas and compost mulches to maintain leaf microbiomes.",
    chemical: "No chemical sprays required. Avoid pesticide application to protect beneficial insects.",
    prevention: "Continue routine crop rotation, soil aeration, drip watering, and daily monitoring."
  }
];

export default function Database() {
  const { t } = useRoot();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDisease, setSelectedDisease] = useState<typeof DISEASE_DATABASE[0] | null>(DISEASE_DATABASE[1]);

  const filteredDiseases = DISEASE_DATABASE.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Title */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {t("dbTitle")}
        </h1>
        <p className="mt-2 text-muted">
          {t("dbSubtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left column: List & Search */}
        <div className="flex flex-col gap-4">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted" />
            <input
              type="text"
              placeholder={t("dbSearchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-sm rounded-xl border border-border bg-card-bg pl-10 pr-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary text-foreground outline-none transition-all shadow-sm"
            />
          </div>

          {/* Disease List */}
          <div className="rounded-2xl border border-border bg-card-bg p-4 shadow-sm space-y-1 max-h-[500px] overflow-y-auto">
            {filteredDiseases.length > 0 ? (
              filteredDiseases.map((disease) => {
                const isSelected = selectedDisease?.name === disease.name;
                return (
                  <button
                    key={disease.name}
                    onClick={() => setSelectedDisease(disease)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-primary/10 text-primary"
                        : "text-foreground hover:bg-muted-bg"
                    }`}
                  >
                    {disease.name}
                  </button>
                );
              })
            ) : (
              <div className="text-center py-8 text-sm text-muted">
                No matching diseases found.
              </div>
            )}
          </div>
        </div>

        {/* Right column: Selected Disease Details */}
        <div className="md:col-span-2">
          {selectedDisease ? (
            <div className="rounded-2xl border border-border bg-card-bg p-6 sm:p-8 shadow-sm flex flex-col gap-6 animate-in fade-in duration-200">
              {/* Header */}
              <div>
                <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
                  {selectedDisease.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-foreground bg-muted-bg/30 border border-border/50 p-4 rounded-xl">
                  {selectedDisease.description}
                </p>
              </div>

              {/* Grid of attributes */}
              <div className="space-y-4">
                {/* Symptoms */}
                <div className="flex gap-4 p-4 rounded-xl border border-border/50 bg-muted-bg/10">
                  <Activity className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Symptoms</span>
                    <span className="text-sm leading-relaxed text-foreground">{selectedDisease.symptoms}</span>
                  </div>
                </div>

                {/* Causes */}
                <div className="flex gap-4 p-4 rounded-xl border border-border/50 bg-muted-bg/10">
                  <AlertTriangle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Causes</span>
                    <span className="text-sm leading-relaxed text-foreground">{selectedDisease.causes}</span>
                  </div>
                </div>

                {/* Organic Treatment */}
                <div className="flex gap-4 p-4 rounded-xl border border-border/50 bg-muted-bg/10">
                  <Leaf className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Organic Control</span>
                    <span className="text-sm leading-relaxed text-foreground">{selectedDisease.organic}</span>
                  </div>
                </div>

                {/* Chemical Treatment */}
                <div className="flex gap-4 p-4 rounded-xl border border-border/50 bg-muted-bg/10">
                  <FlaskConical className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Chemical Control</span>
                    <span className="text-sm leading-relaxed text-foreground">{selectedDisease.chemical}</span>
                  </div>
                </div>

                {/* Prevention */}
                <div className="flex gap-4 p-4 rounded-xl border border-border/50 bg-muted-bg/10">
                  <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-muted uppercase tracking-wider block mb-1">Prevention Measures</span>
                    <span className="text-sm leading-relaxed text-foreground">{selectedDisease.prevention}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-card-bg p-12 text-center text-muted shadow-sm h-full flex flex-col justify-center items-center">
              <Info className="h-12 w-12 text-muted mb-4" />
              <span>Select a disease from the list to view detailed management parameters.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

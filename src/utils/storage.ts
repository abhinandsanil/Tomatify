export interface DiagnosisRecord {
  id: string;
  date: string;
  disease: string;
  confidence: number;
  original_image: string; // base64
  gradcam_image: string; // base64
  lime_image: string; // base64
  recommendations: {
    description: string;
    symptoms: string;
    causes: string;
    severity: string;
    organic_treatment: string;
    chemical_treatment: string;
    prevention: string;
    irrigation: string;
    nutrient_management: string;
    environmental_conditions: string;
    action_plan: string;
  };
  severity: string;
}

const STORAGE_KEY = "tomatify_diagnosis_history";

export function getCredentials() {
  if (typeof window === "undefined") return { supabaseUrl: "", supabaseKey: "", geminiKey: "" };
  return {
    supabaseUrl: localStorage.getItem("tomatify_supabase_url") || "",
    supabaseKey: localStorage.getItem("tomatify_supabase_key") || "",
    geminiKey: localStorage.getItem("tomatify_gemini_key") || "",
  };
}

export function saveCredentials(url: string, key: string, geminiKey: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("tomatify_supabase_url", url);
  localStorage.setItem("tomatify_supabase_key", key);
  localStorage.setItem("tomatify_gemini_key", geminiKey);
}

// Get history (Local + optional Supabase sync)
export async function getHistory(): Promise<DiagnosisRecord[]> {
  if (typeof window === "undefined") return [];
  
  // 1. Get from localStorage
  const localData = localStorage.getItem(STORAGE_KEY);
  let records: DiagnosisRecord[] = localData ? JSON.parse(localData) : [];
  
  const { supabaseUrl, supabaseKey } = getCredentials();
  if (supabaseUrl && supabaseKey) {
    try {
      // Clean URLs and prepare headers
      const url = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/diagnoses?order=date.desc`;
      const res = await fetch(url, {
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          "Prefer": "return=representation"
        }
      });
      if (res.ok) {
        const remoteRecords: DiagnosisRecord[] = await res.json();
        // Merge records (remote wins, save to local as cache)
        if (remoteRecords && remoteRecords.length > 0) {
          records = remoteRecords;
          localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        }
      }
    } catch (e) {
      printError("Supabase fetch failed, using local storage", e);
    }
  }
  
  // Sort descending by date
  return records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

// Add diagnosis record
export async function addRecord(record: DiagnosisRecord): Promise<DiagnosisRecord> {
  if (typeof window === "undefined") return record;
  
  // 1. Save to local
  const records = await getHistory();
  records.unshift(record);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  
  const { supabaseUrl, supabaseKey } = getCredentials();
  if (supabaseUrl && supabaseKey) {
    try {
      const url = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/diagnoses`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          "Prefer": "return=representation"
        },
        body: JSON.stringify(record)
      });
      if (res.ok) {
        const saved = await res.json();
        if (saved && saved[0]) return saved[0];
      }
    } catch (e) {
      printError("Supabase insert failed, queued locally", e);
    }
  }
  
  return record;
}

// Delete diagnosis record
export async function deleteRecord(id: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  
  // 1. Delete from local
  const records = await getHistory();
  const filtered = records.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  
  const { supabaseUrl, supabaseKey } = getCredentials();
  if (supabaseUrl && supabaseKey) {
    try {
      const url = `${supabaseUrl.replace(/\/$/, "")}/rest/v1/diagnoses?id=eq.${id}`;
      const res = await fetch(url, {
        method: "DELETE",
        headers: {
          "apikey": supabaseKey,
          "Authorization": `Bearer ${supabaseKey}`,
          "Content-Type": "application/json"
        }
      });
      return res.ok;
    } catch (e) {
      printError("Supabase delete failed", e);
      return false;
    }
  }
  
  return true;
}

// Clear all local history
export function clearLocalHistory() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}

function printError(msg: string, err: any) {
  console.warn(`[Tomatify Storage] ${msg}:`, err);
}

import { useState, useEffect } from "react";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const POTENTIAL_COLORS = {
  Legendary: { bg: "#1a0d2e", border: "#a855f7", glow: "#7c3aed", label: "#d8b4fe", tier: "LEGENDARY" },
  Unique:    { bg: "#1a1000", border: "#f59e0b", glow: "#d97706", label: "#fde68a", tier: "UNIQUE" },
  Epic:      { bg: "#0d0a1f", border: "#6366f1", glow: "#4f46e5", label: "#c7d2fe", tier: "EPIC" },
  Rare:      { bg: "#001a0a", border: "#22c55e", glow: "#16a34a", label: "#86efac", tier: "RARE" },
  None:      { bg: "#0f0f0f", border: "#4b5563", glow: "#374151", label: "#9ca3af", tier: "NO POTENTIAL" },
};

const SLOT_LAYOUT = [
  [null,       "Hat",       null       ],
  ["Earring",  "Face",      "Eye"      ],
  ["Pendant",  "Top",       "Cape"     ],
  ["Pendant2", "Bottom",    "Belt"     ],
  ["Ring1",    "Gloves",    "Weapon"   ],
  ["Ring2",    "Shoes",     "Secondary"],
  ["Ring3",    "Ring4",     "Emblem"   ],
];

const SAMPLE_CHARACTERS = [
  {
    name: "BishopMain",
    gid: null,
    data: [
      { slot: "Hat",       name: "Arcane Umbra Mage Hat",    stars: 22, potential: "Legendary", line1: "INT +13%",      line2: "INT +13%",        line3: "Crit DMG +8%"    },
      { slot: "Top",       name: "Arcane Umbra Mage Top",    stars: 21, potential: "Legendary", line1: "INT +13%",      line2: "INT +9%",         line3: "Boss DMG +12%"   },
      { slot: "Bottom",    name: "Arcane Umbra Mage Bottom", stars: 21, potential: "Unique",    line1: "INT +9%",       line2: "INT +9%",         line3: "INT +6%"         },
      { slot: "Weapon",    name: "Arcane Umbra Staff",       stars: 22, potential: "Legendary", line1: "Boss DMG +40%", line2: "Boss DMG +40%",   line3: "Ignore DEF +35%" },
      { slot: "Gloves",    name: "Arcane Umbra Mage Gloves", stars: 17, potential: "Legendary", line1: "Crit DMG +8%",  line2: "Crit DMG +8%",   line3: "ATT +12%"        },
      { slot: "Shoes",     name: "Arcane Umbra Mage Shoes",  stars: 18, potential: "Epic",      line1: "INT +6%",       line2: "Speed +6%",       line3: "INT +3%"         },
      { slot: "Cape",      name: "Arcane Umbra Mage Cape",   stars: 17, potential: "Unique",    line1: "INT +9%",       line2: "INT +6%",         line3: "All Stats +6%"   },
      { slot: "Earring",   name: "Utgard Earrings",          stars: 12, potential: "Rare",      line1: "INT +3%",       line2: "HP +3%",          line3: ""                },
      { slot: "Eye",       name: "Condensed Power Crystal",  stars: 11, potential: "Epic",      line1: "INT +6%",       line2: "INT +3%",         line3: "ATT +3"          },
      { slot: "Face",      name: "Meister's Sigil",          stars: 11, potential: "Epic",      line1: "INT +6%",       line2: "INT +3%",         line3: ""                },
      { slot: "Belt",      name: "Meister's Belt",           stars: 12, potential: "Epic",      line1: "INT +6%",       line2: "INT +3%",         line3: "STR/DEX/LUK +3%" },
      { slot: "Pendant",   name: "Dominator Pendant",        stars: 17, potential: "Legendary", line1: "INT +13%",      line2: "INT +9%",         line3: "Crit DMG +8%"    },
      { slot: "Pendant2",  name: "Mechanical Heart",         stars: 0,  potential: "None",      line1: "",              line2: "",                line3: ""                },
      { slot: "Ring1",     name: "Kanna's Treasure",         stars: 0,  potential: "Legendary", line1: "Boss DMG +12%", line2: "Ignore DEF +10%", line3: "All Stats +12"   },
      { slot: "Ring2",     name: "Meister Ring",             stars: 15, potential: "Legendary", line1: "INT +13%",      line2: "INT +9%",         line3: "All Stats +9%"   },
      { slot: "Ring3",     name: "Reinforced Ring",          stars: 0,  potential: "Rare",      line1: "HP +3%",        line2: "",                line3: ""                },
      { slot: "Ring4",     name: "Explorer Crusader Ring",   stars: 0,  potential: "None",      line1: "",              line2: "",                line3: ""                },
      { slot: "Secondary", name: "Arcane Umbra Wand",        stars: 22, potential: "Legendary", line1: "Boss DMG +40%", line2: "Boss DMG +30%",   line3: "Ignore DEF +30%" },
      { slot: "Emblem",    name: "Gold Maple Leaf Emblem",   stars: 0,  potential: "Legendary", line1: "ATT +12%",      line2: "Ignore DEF +10%", line3: "ATT +9%"         },
    ],
  },
  {
    name: "NightLordAlt",
    gid: null,
    data: [
      { slot: "Hat",       name: "Arcane Umbra Thief Hat",   stars: 20, potential: "Legendary", line1: "LUK +13%",      line2: "LUK +13%",        line3: "Boss DMG +12%"   },
      { slot: "Top",       name: "Arcane Umbra Thief Top",   stars: 19, potential: "Unique",    line1: "LUK +9%",       line2: "LUK +9%",         line3: "LUK +6%"         },
      { slot: "Weapon",    name: "Arcane Umbra Claw",        stars: 21, potential: "Legendary", line1: "Boss DMG +40%", line2: "Boss DMG +30%",   line3: "Ignore DEF +35%" },
      { slot: "Gloves",    name: "Meister Gloves",           stars: 12, potential: "Epic",      line1: "ATT +6%",       line2: "ATT +3%",         line3: ""                },
      { slot: "Shoes",     name: "Arcane Umbra Thief Shoes", stars: 15, potential: "Epic",      line1: "LUK +6%",       line2: "Speed +6%",       line3: ""                },
      { slot: "Emblem",    name: "Gold Maple Leaf Emblem",   stars: 0,  potential: "Legendary", line1: "ATT +12%",      line2: "Ignore DEF +10%", line3: "ATT +9%"         },
    ],
  },
];

const STORAGE_KEY = "maple-equip-config-v2";

// ─── CSV PARSER ──────────────────────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g, ""));
  return lines.slice(1).map(line => {
    const cols = line.split(",").map(c => c.trim().replace(/^"|"$/g, ""));
    const row = {};
    headers.forEach((h, i) => { row[h] = cols[i] || ""; });
    return {
      slot:      row["slot"]      || "",
      name:      row["name"]      || "",
      stars:     parseInt(row["stars"] || row["starforce"] || "0") || 0,
      potential: row["potential"] || "None",
      line1:     row["line1"]     || "",
      line2:     row["line2"]     || "",
      line3:     row["line3"]     || "",
    };
  }).filter(r => r.slot);
}

// ─── STAR DISPLAY ────────────────────────────────────────────────────────────
function StarForce({ count }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      {[0,1,2,3,4].map(rowIdx => (
        <div key={rowIdx} style={{ display: "flex", gap: 2 }}>
          {Array.from({ length: 5 }).map((_, i) => {
            const starNum = rowIdx * 5 + i + 1;
            const isActive = starNum <= count;
            const color = starNum <= 15 ? "#facc15" : starNum <= 20 ? "#f97316" : "#ef4444";
            return <span key={i} style={{ fontSize: 8, color: isActive ? color : "#2d2d2d", textShadow: isActive ? `0 0 4px ${color}` : "none", lineHeight: 1 }}>★</span>;
          })}
        </div>
      ))}
    </div>
  );
}

// ─── EQUIP CARD ──────────────────────────────────────────────────────────────
function EquipCard({ item, onClick, isSelected }) {
  if (!item) return <div style={{ width: 52, height: 52 }} />;
  const pot = POTENTIAL_COLORS[item.potential] || POTENTIAL_COLORS.None;
  const isEmpty = !item.name;
  return (
    <div onClick={() => onClick(item)} title={item.name} style={{
      width: 52, height: 52, background: isEmpty ? "#111" : pot.bg,
      border: `2px solid ${isSelected ? "#fff" : pot.border}`, borderRadius: 4,
      cursor: isEmpty ? "default" : "pointer",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
      boxShadow: isSelected ? `0 0 10px #fff, inset 0 0 8px ${pot.glow}` : `0 0 6px ${pot.glow}44, inset 0 0 4px ${pot.glow}22`,
      transition: "all 0.15s ease", position: "relative", overflow: "hidden",
    }}>
      {!isEmpty && item.potential !== "None" && (
        <div style={{ position: "absolute", top: 2, right: 2, width: 6, height: 6, borderRadius: "50%", background: pot.border, boxShadow: `0 0 4px ${pot.glow}` }} />
      )}
      <div style={{ fontSize: 7, color: isEmpty ? "#333" : "#aaa", fontFamily: "monospace", textAlign: "center", lineHeight: 1, padding: "0 2px", maxWidth: 48, overflow: "hidden", whiteSpace: "nowrap" }}>
        {item.slot}
      </div>
      {!isEmpty && item.stars > 0 && <StarForce count={item.stars} />}
      {isEmpty && <div style={{ fontSize: 16, color: "#333" }}>—</div>}
    </div>
  );
}

// ─── DETAIL PANEL ─────────────────────────────────────────────────────────────
function DetailPanel({ item }) {
  if (!item || !item.name) return (
    <div style={{ flex: 1, background: "#0a0a0f", border: "1px solid #1f2937", borderRadius: 6, padding: 20, display: "flex", alignItems: "center", justifyContent: "center", color: "#4b5563", fontFamily: "monospace", fontSize: 13 }}>
      Click an equipment slot
    </div>
  );
  const pot = POTENTIAL_COLORS[item.potential] || POTENTIAL_COLORS.None;
  return (
    <div style={{ flex: 1, background: pot.bg, border: `2px solid ${pot.border}`, borderRadius: 6, padding: 16, boxShadow: `0 0 20px ${pot.glow}44`, fontFamily: "'Courier New', monospace", minWidth: 220 }}>
      <div style={{ textAlign: "center", marginBottom: 12, borderBottom: `1px solid ${pot.border}55`, paddingBottom: 10 }}>
        <div style={{ fontSize: 11, color: pot.label, letterSpacing: 2, marginBottom: 4 }}>{pot.tier}</div>
        <div style={{ fontSize: 14, color: "#f9fafb", fontWeight: "bold", lineHeight: 1.3 }}>{item.name}</div>
        <div style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>[{item.slot}]</div>
      </div>
      {item.stars > 0 && (
        <div style={{ marginBottom: 12, textAlign: "center" }}>
          <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 4 }}>STAR FORCE</div>
          <div style={{ fontSize: 13, color: "#facc15", fontWeight: "bold" }}>✦ {item.stars} Stars</div>
          <div style={{ marginTop: 4, display: "flex", justifyContent: "center" }}><StarForce count={item.stars} /></div>
        </div>
      )}
      {item.potential !== "None" && (item.line1 || item.line2 || item.line3) && (
        <div style={{ background: `${pot.glow}22`, border: `1px solid ${pot.border}55`, borderRadius: 4, padding: "8px 10px" }}>
          <div style={{ fontSize: 10, color: pot.label, letterSpacing: 1.5, marginBottom: 6 }}>POTENTIAL</div>
          {[item.line1, item.line2, item.line3].filter(Boolean).map((line, i) => (
            <div key={i} style={{ fontSize: 12, color: i === 0 ? pot.label : "#d1d5db", padding: "2px 0", borderBottom: i < 2 ? `1px solid ${pot.border}22` : "none", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: pot.border, fontSize: 10 }}>◈</span>{line}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SETUP MODAL ─────────────────────────────────────────────────────────────
function SetupModal({ config, onSave, onClose }) {
  const [sheetId, setSheetId] = useState(config.sheetId || "");
  const [chars, setChars]     = useState(config.characters?.length ? config.characters : [{ name: "", gid: "0" }]);

  const addChar   = () => setChars(c => [...c, { name: "", gid: "" }]);
  const removeChar = idx => setChars(c => c.filter((_, i) => i !== idx));
  const updateChar = (idx, field, val) => setChars(c => c.map((ch, i) => i === idx ? { ...ch, [field]: val } : ch));

  const handleSave = () => {
    onSave({ sheetId: sheetId.trim(), characters: chars.filter(c => c.name.trim() && c.gid.trim() !== "") });
    onClose();
  };

  // Extract sheet ID from full URL if pasted
  const handleSheetIdChange = (val) => {
    const match = val.match(/\/d\/([a-zA-Z0-9-_]+)/);
    setSheetId(match ? match[1] : val);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000c", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ background: "#0d1117", border: "2px solid #1e3a5f", borderRadius: 8, padding: 24, width: 520, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto", fontFamily: "monospace" }}>
        <div style={{ fontSize: 13, color: "#60a5fa", letterSpacing: 2, marginBottom: 16 }}>⚙ SHEET CONFIGURATION</div>

        {/* Sheet ID */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 6 }}>
            GOOGLE SHEET URL OR ID
            <span style={{ color: "#4b5563", marginLeft: 8 }}>(the sheet must be set to "Anyone with link can view")</span>
          </div>
          <input
            value={sheetId}
            onChange={e => handleSheetIdChange(e.target.value)}
            placeholder="Paste full URL or just the Sheet ID..."
            style={{ width: "100%", background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 4, padding: "7px 10px", color: "#e2e8f0", fontSize: 11, fontFamily: "monospace", outline: "none", boxSizing: "border-box" }}
          />
          {sheetId && (
            <div style={{ fontSize: 9, color: "#4ade80", marginTop: 4 }}>✓ Sheet ID: {sheetId}</div>
          )}
        </div>

        {/* Characters */}
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 8 }}>
            CHARACTERS — one per sheet tab
            <span style={{ color: "#4b5563", marginLeft: 8 }}>(find Tab GID in the URL: ...gid=<strong style={{color:"#4ade80"}}>123456</strong>)</span>
          </div>
          {chars.map((ch, idx) => (
            <div key={idx} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
              <input
                value={ch.name}
                onChange={e => updateChar(idx, "name", e.target.value)}
                placeholder="Character name"
                style={{ flex: 2, background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 4, padding: "6px 8px", color: "#e2e8f0", fontSize: 11, fontFamily: "monospace", outline: "none" }}
              />
              <input
                value={ch.gid}
                onChange={e => updateChar(idx, "gid", e.target.value)}
                placeholder="Tab GID (e.g. 0)"
                style={{ flex: 1, background: "#1a1f2e", border: "1px solid #2d3748", borderRadius: 4, padding: "6px 8px", color: "#e2e8f0", fontSize: 11, fontFamily: "monospace", outline: "none" }}
              />
              <button onClick={() => removeChar(idx)} style={{ background: "#1a0a0a", border: "1px solid #7f1d1d", borderRadius: 4, padding: "5px 8px", color: "#f87171", fontSize: 11, cursor: "pointer" }}>✕</button>
            </div>
          ))}
          <button onClick={addChar} style={{ background: "#0a1a0a", border: "1px solid #14532d", borderRadius: 4, padding: "5px 12px", color: "#4ade80", fontSize: 10, cursor: "pointer", letterSpacing: 1 }}>
            + ADD CHARACTER
          </button>
        </div>

        {/* How to find GID */}
        <div style={{ background: "#0a0f1a", border: "1px solid #1e3a5f", borderRadius: 4, padding: 10, marginBottom: 16, fontSize: 9, color: "#4b5563", lineHeight: 1.6 }}>
          <span style={{ color: "#60a5fa" }}>HOW TO FIND TAB GID:</span> In Google Sheets, click your character tab → look at the URL bar → it ends in <code style={{ color: "#4ade80" }}>#gid=XXXXXXX</code>. The first tab is usually <code style={{ color: "#4ade80" }}>0</code>.
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ background: "transparent", border: "1px solid #374151", borderRadius: 4, padding: "7px 16px", color: "#9ca3af", fontSize: 11, cursor: "pointer", fontFamily: "monospace" }}>CANCEL</button>
          <button onClick={handleSave} style={{ background: "#1e3a5f", border: "1px solid #2563eb", borderRadius: 4, padding: "7px 16px", color: "#93c5fd", fontSize: 11, cursor: "pointer", fontFamily: "monospace", letterSpacing: 1 }}>SAVE & LOAD</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [config, setConfig]         = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
  });
  const [characters, setCharacters] = useState(SAMPLE_CHARACTERS);
  const [activeIdx, setActiveIdx]   = useState(0);
  const [selected, setSelected]     = useState(null);
  const [loading, setLoading]       = useState(false);
  const [errors, setErrors]         = useState({});
  const [showSetup, setShowSetup]   = useState(false);
  const [usingSample, setUsingSample] = useState(true);

  const fetchChar = async (sheetId, gid) => {
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    const parsed = parseCSV(text);
    if (!parsed.length) throw new Error("No rows parsed — check column headers");
    return parsed;
  };

  const loadAllChars = async (cfg) => {
    if (!cfg.sheetId || !cfg.characters?.length) return;
    setLoading(true);
    setUsingSample(false);
    const newErrors = {};
    const loaded = await Promise.all(
      cfg.characters.map(async (ch) => {
        try {
          const data = await fetchChar(cfg.sheetId, ch.gid);
          return { name: ch.name, gid: ch.gid, data };
        } catch (e) {
          newErrors[ch.name] = e.message;
          return { name: ch.name, gid: ch.gid, data: [] };
        }
      })
    );
    setCharacters(loaded);
    setErrors(newErrors);
    setActiveIdx(0);
    setSelected(null);
    setLoading(false);
  };

  const handleSaveConfig = (cfg) => {
    setConfig(cfg);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    loadAllChars(cfg);
  };

  useEffect(() => {
    if (config.sheetId && config.characters?.length) {
      loadAllChars(config);
    }
  }, []);

  const activeChar = characters[activeIdx] || characters[0];
  const slotMap = {};
  (activeChar?.data || []).forEach(item => { slotMap[item.slot] = item; });

  return (
    <div style={{ minHeight: "100vh", background: "radial-gradient(ellipse at 50% 0%, #0d1117 0%, #050508 70%)", padding: 20, fontFamily: "monospace" }}>

      {showSetup && <SetupModal config={config} onSave={handleSaveConfig} onClose={() => setShowSetup(false)} />}

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 18, color: "#facc15", letterSpacing: 4, textShadow: "0 0 20px #ca8a04", fontWeight: "bold" }}>⚔ EQUIPMENT WINDOW</div>
        <div style={{ fontSize: 10, color: "#4b5563", letterSpacing: 2, marginTop: 2 }}>MAPLESTORY CHARACTER GEAR</div>
        <button onClick={() => setShowSetup(true)} style={{ marginTop: 8, background: "transparent", border: "1px solid #374151", borderRadius: 4, padding: "3px 10px", color: "#9ca3af", fontSize: 10, cursor: "pointer", letterSpacing: 1 }}>
          ⚙ SHEET SETUP
        </button>
        {usingSample && (
          <div style={{ fontSize: 9, color: "#4b5563", marginTop: 4 }}>Showing sample data — click SHEET SETUP to connect your Google Sheet</div>
        )}
        {loading && <div style={{ fontSize: 10, color: "#60a5fa", marginTop: 4 }}>Loading characters...</div>}
      </div>

      {/* Character tabs */}
      <div style={{ display: "flex", justifyContent: "center", gap: 4, marginBottom: 16, flexWrap: "wrap" }}>
        {characters.map((ch, idx) => {
          const isActive = idx === activeIdx;
          const hasError = errors[ch.name];
          return (
            <button key={idx} onClick={() => { setActiveIdx(idx); setSelected(null); }} style={{
              background: isActive ? "#1a1f2e" : "transparent",
              border: `1px solid ${isActive ? "#facc15" : "#374151"}`,
              borderBottom: isActive ? "1px solid #1a1f2e" : "1px solid #374151",
              borderRadius: "4px 4px 0 0",
              padding: "5px 14px", color: isActive ? "#facc15" : "#6b7280",
              fontSize: 11, cursor: "pointer", fontFamily: "monospace",
              textShadow: isActive ? "0 0 8px #ca8a04" : "none",
              transition: "all 0.15s",
            }}>
              {hasError ? "⚠ " : ""}{ch.name}
            </button>
          );
        })}
      </div>

      {/* Error for active char */}
      {errors[activeChar?.name] && (
        <div style={{ color: "#f87171", fontSize: 10, textAlign: "center", marginBottom: 8 }}>
          ⚠ {activeChar.name}: {errors[activeChar.name]}
        </div>
      )}

      {/* Main layout */}
      <div style={{ display: "flex", gap: 16, justifyContent: "center", alignItems: "flex-start", flexWrap: "wrap" }}>
        {/* Grid */}
        <div style={{ background: "#0a0c12", border: "2px solid #1f2937", borderRadius: "0 8px 8px 8px", padding: 14, boxShadow: "0 0 30px #000a" }}>
          <div style={{ fontSize: 10, color: "#374151", textAlign: "center", marginBottom: 10, letterSpacing: 2 }}>EQUIPMENT SLOTS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {SLOT_LAYOUT.map((row, ri) => (
              <div key={ri} style={{ display: "flex", gap: 6 }}>
                {row.map((slot, ci) => {
                  if (!slot) return <div key={ci} style={{ width: 52, height: 52 }} />;
                  const item = slotMap[slot] || { slot, name: "", stars: 0, potential: "None" };
                  return <EquipCard key={slot} item={item} isSelected={selected?.slot === slot} onClick={setSelected} />;
                })}
              </div>
            ))}
          </div>
          {/* Legend */}
          <div style={{ marginTop: 12, borderTop: "1px solid #1f2937", paddingTop: 10, display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
            {Object.entries(POTENTIAL_COLORS).map(([tier, col]) => (
              <div key={tier} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.border, boxShadow: `0 0 4px ${col.glow}` }} />
                <span style={{ fontSize: 8, color: col.label }}>{tier}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        <div style={{ width: 240, display: "flex" }}><DetailPanel item={selected} /></div>
      </div>

      {/* Sheet format reference */}
      <div style={{ marginTop: 24, maxWidth: 600, margin: "24px auto 0", background: "#0a0f1a", border: "1px solid #1e3a5f", borderRadius: 6, padding: 14 }}>
        <div style={{ fontSize: 10, color: "#60a5fa", letterSpacing: 1.5, marginBottom: 8 }}>📋 SHEET COLUMN FORMAT (each character tab)</div>
        <table style={{ width: "100%", fontSize: 10, borderCollapse: "collapse", color: "#9ca3af" }}>
          <thead>
            <tr>{["slot","name","stars","potential","line1","line2","line3"].map(h => (
              <th key={h} style={{ padding: "3px 6px", textAlign: "left", color: "#4ade80", borderBottom: "1px solid #1e3a5f" }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            <tr>{["Hat","Arcane Umbra Hat","22","Legendary","INT +13%","INT +13%","Crit DMG +8%"].map((v,i) => (
              <td key={i} style={{ padding: "3px 6px", fontSize: 9 }}>{v}</td>
            ))}</tr>
          </tbody>
        </table>
        <div style={{ fontSize: 9, color: "#374151", marginTop: 8 }}>
          Potential: Legendary | Unique | Epic | Rare | None &nbsp;|&nbsp;
          Slots: Hat, Top, Bottom, Weapon, Secondary, Gloves, Shoes, Cape, Belt, Earring, Eye, Face, Pendant, Pendant2, Ring1–Ring4, Emblem
        </div>
      </div>
    </div>
  );
}

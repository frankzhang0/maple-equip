import { useState, useEffect, useRef } from "react";

const STORAGE_KEY = "maple-equip-config-v3";

const POTENTIAL_COLORS = {
  Legendary: { border: "#16a34a", l1: "#4ade80", l2: "#22c55e", badge: "rgba(22,163,74,0.18)" },
  Unique:    { border: "#d4a843", l1: "#fde68a", l2: "#ca8a04", badge: "rgba(212,168,67,0.18)" },
  Epic:      { border: "#6366f1", l1: "#c7d2fe", l2: "#818cf8", badge: "rgba(99,102,241,0.18)" },
  Rare:      { border: "#22c55e", l1: "#86efac", l2: "#4ade80", badge: "rgba(34,197,94,0.18)" },
  None:      { border: "#2d3f50", l1: "#374151", l2: "#374151", badge: "transparent" },
};

const STAR_COLOR = (n) => n >= 21 ? "#ef4444" : n >= 16 ? "#f97316" : n > 0 ? "#facc15" : "#2d3f50";

const SLOT_GRID = [
  ["Medal",    "Hat",     null,    null,      "Eye"     ],
  ["Earring",  null,      null,    null,      "Face"    ],
  [null,       null,      null,    null,      "Cape"    ],
  ["Pendant",  "Top",     null,    "Shoulder",null      ],
  ["Pendant2", "Bottom",  null,    "Belt",    null      ],
  ["Ring1",    "Gloves",  null,    "Weapon",  null      ],
  ["Ring2",    "Shoes",   null,    "Secondary",null     ],
  ["Ring3",    "Ring4",   null,    "Emblem",  null      ],
];

const CHAR_ROWS = { startRow: 1, endRow: 3, startCol: 1, endCol: 2 };

const SAMPLE_DATA = {
  BishopMain: {
    charImage: "https://i.imgur.com/QTnJSXK.png",
    items: [
      { slot:"Hat",       name:"Arcane Umbra Mage Hat",    stars:22, potential:"Legendary", line1:"INT +13%",      line2:"INT +13%",        imageUrl:"" },
      { slot:"Top",       name:"Arcane Umbra Mage Top",    stars:21, potential:"Legendary", line1:"INT +13%",      line2:"INT +9%",          imageUrl:"" },
      { slot:"Bottom",    name:"Arcane Umbra Mage Bottom", stars:21, potential:"Unique",    line1:"INT +9%",       line2:"INT +9%",          imageUrl:"" },
      { slot:"Weapon",    name:"Arcane Umbra Staff",       stars:22, potential:"Legendary", line1:"Boss DMG +40%", line2:"Boss DMG +40%",    imageUrl:"" },
      { slot:"Secondary", name:"Arcane Umbra Wand",        stars:22, potential:"Legendary", line1:"Boss DMG +40%", line2:"Boss DMG +30%",    imageUrl:"" },
      { slot:"Gloves",    name:"Arcane Umbra Mage Gloves", stars:17, potential:"Legendary", line1:"Crit DMG +8%",  line2:"Crit DMG +8%",     imageUrl:"" },
      { slot:"Shoes",     name:"Arcane Umbra Mage Shoes",  stars:18, potential:"Legendary", line1:"INT +6%",       line2:"Speed +6%",        imageUrl:"" },
      { slot:"Cape",      name:"Arcane Umbra Mage Cape",   stars:17, potential:"Unique",    line1:"INT +9%",       line2:"INT +6%",          imageUrl:"" },
      { slot:"Belt",      name:"Meister's Belt",           stars:12, potential:"Epic",      line1:"INT +6%",       line2:"INT +3%",          imageUrl:"" },
      { slot:"Earring",   name:"Utgard Earrings",          stars:12, potential:"Rare",      line1:"INT +3%",       line2:"HP +3%",           imageUrl:"" },
      { slot:"Eye",       name:"Condensed Power Crystal",  stars:11, potential:"Epic",      line1:"INT +6%",       line2:"INT +3%",          imageUrl:"" },
      { slot:"Face",      name:"Meister's Sigil",          stars:11, potential:"Epic",      line1:"INT +6%",       line2:"INT +3%",          imageUrl:"" },
      { slot:"Pendant",   name:"Dominator Pendant",        stars:17, potential:"Legendary", line1:"INT +13%",      line2:"INT +9%",          imageUrl:"" },
      { slot:"Pendant2",  name:"Mechanical Heart",         stars:0,  potential:"None",      line1:"",              line2:"",                 imageUrl:"" },
      { slot:"Ring1",     name:"Kanna's Treasure",         stars:0,  potential:"Legendary", line1:"Boss DMG +12%", line2:"Ignore DEF +10%",  imageUrl:"" },
      { slot:"Ring2",     name:"Meister Ring",             stars:15, potential:"Legendary", line1:"INT +13%",      line2:"INT +9%",          imageUrl:"" },
      { slot:"Ring3",     name:"Reinforced Ring",          stars:0,  potential:"Rare",      line1:"HP +3%",        line2:"",                 imageUrl:"" },
      { slot:"Ring4",     name:"Explorer Crusader Ring",   stars:0,  potential:"None",      line1:"",              line2:"",                 imageUrl:"" },
      { slot:"Emblem",    name:"Gold Maple Leaf Emblem",   stars:0,  potential:"Legendary", line1:"ATT +12%",      line2:"Ignore DEF +10%",  imageUrl:"" },
      { slot:"Shoulder",  name:"Arcane Umbra Mage Shldrs", stars:15, potential:"Unique",    line1:"INT +9%",       line2:"INT +6%",          imageUrl:"" },
      { slot:"Medal",     name:"Adventurer Medal",         stars:0,  potential:"None",      line1:"",              line2:"",                 imageUrl:"" },
    ]
  },
  NightLordAlt: {
    charImage: "",
    items: [
      { slot:"Hat",    name:"Arcane Umbra Thief Hat",  stars:20, potential:"Legendary", line1:"LUK +13%",      line2:"LUK +13%",       imageUrl:"" },
      { slot:"Weapon", name:"Arcane Umbra Claw",       stars:21, potential:"Legendary", line1:"Boss DMG +40%", line2:"Boss DMG +30%",  imageUrl:"" },
      { slot:"Emblem", name:"Gold Maple Leaf Emblem",  stars:0,  potential:"Legendary", line1:"ATT +12%",      line2:"Ignore DEF +10%",imageUrl:"" },
    ]
  }
};

function parseCSV(text) {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return null;
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/\s+/g,""));
  const items = lines.slice(1).map(line => {
    const cols = line.split(",").map(c => c.trim().replace(/^"|"$/g,""));
    const row = {};
    headers.forEach((h,i) => { row[h] = cols[i] || ""; });
    return {
      slot:      row["slot"]      || "",
      name:      row["name"]      || "",
      stars:     parseInt(row["stars"] || "0") || 0,
      potential: row["potential"] || "None",
      line1:     row["line1"]     || "",
      line2:     row["line2"]     || "",
      imageUrl:  row["imageurl"]  || row["imageUrl"] || "",
    };
  }).filter(r => r.slot);
  const charImage = items.find(r => r.slot.toLowerCase() === "charimage")?.name || "";
  return { items: items.filter(r => r.slot.toLowerCase() !== "charimage"), charImage };
}

function ItemSlot({ item, isSelected, onClick, slotName, size }) {
  const [imgErr, setImgErr] = useState(false);
  const pot = POTENTIAL_COLORS[item?.potential] || POTENTIAL_COLORS.None;
  const hasItem = item && item.name;
  const starColor = item ? STAR_COLOR(item.stars) : "#2d3f50";

  return (
    <div
      onClick={() => hasItem && onClick(item)}
      style={{
        width: size, height: size,
        position: "relative",
        background: hasItem ? "#111c27" : "#0a1219",
        border: `1px solid ${hasItem ? pot.border : "#1a2535"}`,
        borderRadius: 4,
        cursor: hasItem ? "pointer" : "default",
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden",
        transition: "border-color 0.15s",
        boxSizing: "border-box",
      }}
    >
      {/* Slot label */}
      <span style={{
        position: "absolute", top: 3, left: 4,
        fontSize: 7, color: "#2d4a5a",
        fontFamily: "'Courier New', monospace",
        lineHeight: 1, pointerEvents: "none", zIndex: 2,
      }}>{slotName}</span>

      {/* Item sprite */}
      {hasItem && (
        item.imageUrl && !imgErr
          ? <img
              src={item.imageUrl}
              alt={item.name}
              onError={() => setImgErr(true)}
              style={{ width: 52, height: 52, objectFit: "contain", imageRendering: "pixelated", zIndex: 1 }}
            />
          : <div style={{
              width: 52, height: 52,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 9, color: pot.l2, fontFamily: "monospace",
              textAlign: "center", padding: "0 4px", lineHeight: 1.2,
            }}>
              {slotName}
            </div>
      )}

      {/* Star badge — top right */}
      {hasItem && (
        <div style={{
          position: "absolute", top: 3, right: 3,
          background: "rgba(0,0,0,0.75)",
          borderRadius: 3, padding: "1px 4px",
          fontSize: 9, fontWeight: "bold",
          color: starColor, lineHeight: 1.3, zIndex: 3,
          fontFamily: "'Courier New', monospace",
        }}>
          {item.stars > 0 ? `✦${item.stars}` : "—"}
        </div>
      )}

      {/* Potential overlay — bottom */}
      {hasItem && (item.line1 || item.line2) && (
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          background: "rgba(0,0,0,0.82)",
          padding: "2px 4px",
          display: "flex", flexDirection: "column", gap: 0,
          zIndex: 3,
        }}>
          {item.line1 && (
            <span style={{ fontSize: 9, fontWeight: 600, color: pot.l1, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {item.line1}
            </span>
          )}
          {item.line2 && (
            <span style={{ fontSize: 9, color: pot.l2, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: 0.85 }}>
              {item.line2}
            </span>
          )}
        </div>
      )}

      {/* Selected highlight */}
      {isSelected && (
        <div style={{
          position: "absolute", inset: 0,
          border: "2px solid #7aafcf",
          borderRadius: 3, pointerEvents: "none", zIndex: 4,
        }} />
      )}
    </div>
  );
}

function CharSlot({ charImage, size }) {
  const [err, setErr] = useState(false);
  const w = size * 2 + 3;
  const h = size * 3 + 6;
  return (
    <div style={{
      width: w, height: h,
      gridColumn: "2 / 4", gridRow: "2 / 5",
      background: "#0d1f2e",
      border: "1px solid #1e3a50",
      borderRadius: 4,
      display: "flex", alignItems: "center", justifyContent: "center",
      overflow: "hidden",
    }}>
      {charImage && !err
        ? <img
            src={charImage}
            alt="Character"
            onError={() => setErr(true)}
            style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "center center", imageRendering: "pixelated" }}
          />
        : <span style={{ fontSize: 10, color: "#1e3a50", fontFamily: "monospace" }}>CHARACTER</span>
      }
    </div>
  );
}

function DetailPanel({ item }) {
  if (!item) return (
    <div style={{ flex: 1, background: "#0a111a", border: "1px solid #1a2535", borderRadius: 6, padding: 20, display: "flex", alignItems: "center", justifyContent: "center", color: "#1e3a50", fontFamily: "monospace", fontSize: 12 }}>
      select a slot
    </div>
  );
  const pot = POTENTIAL_COLORS[item.potential] || POTENTIAL_COLORS.None;
  return (
    <div style={{ flex: 1, background: "#0a111a", border: `1px solid ${pot.border}`, borderRadius: 6, padding: 14, fontFamily: "'Courier New', monospace", minWidth: 180 }}>
      <div style={{ fontSize: 9, color: pot.l2, letterSpacing: 2, marginBottom: 4 }}>{item.potential?.toUpperCase()}</div>
      <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: "bold", lineHeight: 1.3, marginBottom: 4 }}>{item.name}</div>
      <div style={{ fontSize: 10, color: "#4a6a7a", marginBottom: 10 }}>[{item.slot}]</div>
      {item.stars > 0 && (
        <div style={{ marginBottom: 10, padding: "6px 8px", background: "rgba(0,0,0,0.4)", borderRadius: 4, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 10, color: "#4a6a7a" }}>STAR FORCE</span>
          <span style={{ fontSize: 14, fontWeight: "bold", color: STAR_COLOR(item.stars) }}>✦ {item.stars}</span>
        </div>
      )}
      {(item.line1 || item.line2 || item.line3) && item.potential !== "None" && (
        <div style={{ background: `${pot.badge}`, border: `1px solid ${pot.border}44`, borderRadius: 4, padding: "8px 10px" }}>
          <div style={{ fontSize: 9, color: pot.l2, letterSpacing: 1.5, marginBottom: 6 }}>POTENTIAL</div>
          {[item.line1, item.line2, item.line3].filter(Boolean).map((l, i) => (
            <div key={i} style={{ fontSize: 11, color: i === 0 ? pot.l1 : "#9ca3af", padding: "2px 0", display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ color: pot.border, fontSize: 9 }}>◈</span>{l}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SetupModal({ config, onSave, onClose }) {
  const [sheetId, setSheetId] = useState(config.sheetId || "");
  const [chars, setChars] = useState(
    config.characters?.length ? config.characters : [{ name: "", gid: "0" }]
  );

  const handleSheetId = (v) => {
    const m = v.match(/\/d\/([a-zA-Z0-9-_]+)/);
    setSheetId(m ? m[1] : v);
  };

  const updateChar = (i, f, v) => setChars(c => c.map((ch, idx) => idx === i ? { ...ch, [f]: v } : ch));

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ background: "#0d1520", border: "1px solid #1e3a5f", borderRadius: 8, padding: 24, width: 500, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto", fontFamily: "monospace" }}>
        <div style={{ fontSize: 12, color: "#60a5fa", letterSpacing: 2, marginBottom: 16 }}>⚙ SHEET CONFIGURATION</div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 6 }}>GOOGLE SHEET URL OR ID</div>
          <input value={sheetId} onChange={e => handleSheetId(e.target.value)} placeholder="Paste full URL or Sheet ID..."
            style={{ width: "100%", background: "#111c27", border: "1px solid #1e3a5f", borderRadius: 4, padding: "7px 10px", color: "#e2e8f0", fontSize: 11, fontFamily: "monospace", outline: "none", boxSizing: "border-box" }} />
          {sheetId && <div style={{ fontSize: 9, color: "#4ade80", marginTop: 3 }}>✓ ID: {sheetId}</div>}
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 8 }}>
            CHARACTERS &nbsp;<span style={{ color: "#374151" }}>— tab GID from URL: ...#gid=<strong style={{ color: "#4ade80" }}>0</strong></span>
          </div>
          {chars.map((ch, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
              <input value={ch.name} onChange={e => updateChar(i, "name", e.target.value)} placeholder="Character name"
                style={{ flex: 2, background: "#111c27", border: "1px solid #1e3a5f", borderRadius: 4, padding: "6px 8px", color: "#e2e8f0", fontSize: 11, fontFamily: "monospace", outline: "none" }} />
              <input value={ch.gid} onChange={e => updateChar(i, "gid", e.target.value)} placeholder="GID (e.g. 0)"
                style={{ flex: 1, background: "#111c27", border: "1px solid #1e3a5f", borderRadius: 4, padding: "6px 8px", color: "#e2e8f0", fontSize: 11, fontFamily: "monospace", outline: "none" }} />
              <button onClick={() => setChars(c => c.filter((_,idx) => idx !== i))}
                style={{ background: "#1a0a0a", border: "1px solid #7f1d1d", borderRadius: 4, padding: "5px 8px", color: "#f87171", fontSize: 11, cursor: "pointer" }}>✕</button>
            </div>
          ))}
          <button onClick={() => setChars(c => [...c, { name: "", gid: "" }])}
            style={{ background: "#0a1a0a", border: "1px solid #14532d", borderRadius: 4, padding: "5px 12px", color: "#4ade80", fontSize: 10, cursor: "pointer", letterSpacing: 1 }}>+ ADD CHARACTER</button>
        </div>

        <div style={{ background: "#080f18", border: "1px solid #1e3a5f", borderRadius: 4, padding: 10, marginBottom: 16, fontSize: 9, color: "#374151", lineHeight: 1.7 }}>
          <span style={{ color: "#60a5fa" }}>SHEET COLUMNS:</span> slot · name · stars · potential · line1 · line2 · imageUrl<br/>
          <span style={{ color: "#60a5fa" }}>CHARACTER IMAGE:</span> Add a row with slot=<span style={{ color: "#4ade80" }}>charimage</span> and name=your image URL<br/>
          <span style={{ color: "#60a5fa" }}>ITEM SPRITES:</span> Fill imageUrl column with direct image URLs per item
        </div>

        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ background: "transparent", border: "1px solid #374151", borderRadius: 4, padding: "7px 16px", color: "#6b7280", fontSize: 11, cursor: "pointer", fontFamily: "monospace" }}>CANCEL</button>
          <button onClick={() => { onSave({ sheetId: sheetId.trim(), characters: chars.filter(c => c.name.trim()) }); onClose(); }}
            style={{ background: "#0f2a4a", border: "1px solid #2563eb", borderRadius: 4, padding: "7px 16px", color: "#93c5fd", fontSize: 11, cursor: "pointer", fontFamily: "monospace", letterSpacing: 1 }}>SAVE & LOAD</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [config, setConfig] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
  });
  const [characters, setCharacters] = useState(() => {
    return Object.entries(SAMPLE_DATA).map(([name, d]) => ({ name, ...d }));
  });
  const [activeIdx, setActiveIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [zoom, setZoom] = useState(85);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showSetup, setShowSetup] = useState(false);
  const [usingSample, setUsingSample] = useState(true);
  const wrapRef = useRef(null);

  const SLOT_SIZE = 102;
  const GAP = 3;

  const fetchChar = async (sheetId, gid) => {
    const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = parseCSV(await res.text());
    if (!parsed || !parsed.items.length) throw new Error("No rows parsed — check headers");
    return parsed;
  };

  const loadAll = async (cfg) => {
    if (!cfg.sheetId || !cfg.characters?.length) return;
    setLoading(true); setUsingSample(false);
    const errs = {};
    const loaded = await Promise.all(cfg.characters.map(async ch => {
      try {
        const d = await fetchChar(cfg.sheetId, ch.gid);
        return { name: ch.name, items: d.items, charImage: d.charImage };
      } catch(e) {
        errs[ch.name] = e.message;
        return { name: ch.name, items: [], charImage: "" };
      }
    }));
    setCharacters(loaded);
    setErrors(errs);
    setActiveIdx(0);
    setSelected(null);
    setLoading(false);
  };

  const handleSave = (cfg) => {
    setConfig(cfg);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    loadAll(cfg);
  };

  useEffect(() => {
    if (config.sheetId && config.characters?.length) loadAll(config);
  }, []);

  useEffect(() => {
    if (wrapRef.current) {
      const s = zoom / 100;
      const naturalH = SLOT_SIZE * 8 + GAP * 7 + 80;
      wrapRef.current.style.transform = `scale(${s})`;
      wrapRef.current.style.transformOrigin = "top center";
      wrapRef.current.style.marginBottom = `${Math.round((s - 1) * naturalH)}px`;
    }
  }, [zoom]);

  const activeChar = characters[activeIdx] || characters[0];
  const slotMap = {};
  (activeChar?.items || []).forEach(item => { slotMap[item.slot] = item; });

  return (
    <div style={{
      minHeight: "100vh",
      background: "#060b10",
      padding: "20px 16px",
      fontFamily: "'Courier New', monospace",
    }}>
      {showSetup && <SetupModal config={config} onSave={handleSave} onClose={() => setShowSetup(false)} />}

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 16, color: "#c8a84b", letterSpacing: 4, fontWeight: "bold", marginBottom: 4 }}>
          ⚔ EQUIPMENT WINDOW
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
          <button onClick={() => setShowSetup(true)} style={{ background: "transparent", border: "1px solid #1e3a5f", borderRadius: 4, padding: "3px 12px", color: "#4a7a9a", fontSize: 10, cursor: "pointer", letterSpacing: 1 }}>
            ⚙ SHEET SETUP
          </button>
          {usingSample && <span style={{ fontSize: 9, color: "#2d4a5a" }}>showing sample data</span>}
          {loading && <span style={{ fontSize: 9, color: "#60a5fa" }}>loading...</span>}
        </div>
      </div>

      {/* Zoom slider */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 14 }}>
        <span style={{ fontSize: 10, color: "#2d4a5a" }}>zoom</span>
        <input type="range" min="60" max="120" step="5" value={zoom}
          onChange={e => setZoom(parseInt(e.target.value))}
          style={{ width: 140 }} />
        <span style={{ fontSize: 10, color: "#4a7a9a", fontFamily: "monospace", minWidth: 36 }}>{zoom}%</span>
      </div>

      {/* Character tabs */}
      <div style={{ display: "flex", justifyContent: "center", gap: 3, marginBottom: 0, flexWrap: "wrap" }}>
        {characters.map((ch, i) => (
          <button key={i} onClick={() => { setActiveIdx(i); setSelected(null); }} style={{
            background: i === activeIdx ? "#111c27" : "transparent",
            border: `1px solid ${i === activeIdx ? "#c8a84b" : "#1e3a50"}`,
            borderBottom: i === activeIdx ? `1px solid #111c27` : `1px solid #1e3a50`,
            borderRadius: "4px 4px 0 0",
            padding: "4px 14px", color: i === activeIdx ? "#c8a84b" : "#2d4a5a",
            fontSize: 10, cursor: "pointer", fontFamily: "monospace",
          }}>
            {errors[ch.name] ? "⚠ " : ""}{ch.name}
          </button>
        ))}
      </div>

      {/* Main area */}
      <div style={{ display: "flex", gap: 14, justifyContent: "center", alignItems: "flex-start", flexWrap: "wrap" }}>

        {/* Equipment window */}
        <div ref={wrapRef}>
          <div style={{
            background: "#0d1a24",
            border: "2px solid #1e3a50",
            borderRadius: 8,
            padding: 10,
            display: "inline-block",
          }}>
            {/* Grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: `repeat(5, ${SLOT_SIZE}px)`,
              gridTemplateRows: `repeat(8, ${SLOT_SIZE}px)`,
              gap: GAP,
              position: "relative",
            }}>
              {/* Character sprite spanning cols 2-3, rows 2-4 */}
              <div style={{ gridColumn: "2 / 4", gridRow: "2 / 5" }}>
                <CharSlot charImage={activeChar?.charImage} size={SLOT_SIZE} />
              </div>

              {/* All slots */}
              {SLOT_GRID.map((row, ri) =>
                row.map((slotName, ci) => {
                  // Skip cells occupied by char display
                  if (ri >= 1 && ri <= 3 && ci >= 1 && ci <= 2) return null;
                  const key = `${ri}-${ci}`;
                  if (!slotName) return (
                    <div key={key} style={{
                      gridColumn: ci + 1, gridRow: ri + 1,
                      width: SLOT_SIZE, height: SLOT_SIZE,
                      background: "#080e14",
                    }} />
                  );
                  const item = slotMap[slotName];
                  return (
                    <div key={key} style={{ gridColumn: ci + 1, gridRow: ri + 1 }}>
                      <ItemSlot
                        item={item}
                        slotName={slotName}
                        isSelected={selected?.slot === slotName}
                        onClick={setSelected}
                        size={SLOT_SIZE}
                      />
                    </div>
                  );
                })
              )}
            </div>

            {/* Legend */}
            <div style={{ marginTop: 8, paddingTop: 7, borderTop: "1px solid #1a2535", display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              {Object.entries(POTENTIAL_COLORS).map(([tier, col]) => (
                <div key={tier} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <div style={{ width: 6, height: 12, borderRadius: 1, background: col.border }} />
                  <span style={{ fontSize: 8, color: col.l1 }}>{tier}</span>
                </div>
              ))}
              <div style={{ borderLeft: "1px solid #1a2535", paddingLeft: 10, display: "flex", gap: 6, alignItems: "center" }}>
                {[[21,"#ef4444","21+"],[16,"#f97316","16–20"],[1,"#facc15","1–15"]].map(([,c,l]) => (
                  <span key={l} style={{ fontSize: 8, color: c }}>✦{l}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Detail panel */}
        <div style={{ width: 200, paddingTop: 3 }}>
          <DetailPanel item={selected} />
        </div>

      </div>
    </div>
  );
}

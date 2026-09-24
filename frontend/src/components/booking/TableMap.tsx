import type { TableItem } from "../../services/restaurantService";
import { Users, Sparkles, Check } from "lucide-react";

interface TableMapProps {
  tables: TableItem[];
  selectedTable: TableItem | null;
  onSelectTable: (table: TableItem) => void;
  bookedTableNumbers?: string[];
}

export default function TableMap({ tables, selectedTable, onSelectTable, bookedTableNumbers = [] }: TableMapProps) {
  const getStatusColor = (table: TableItem, isSelected: boolean) => {
    if (isSelected) return "border-[#D9A441] bg-[#D9A441]/20 text-[#D9A441] shadow-[0_0_20px_rgba(217,164,65,0.4)] scale-105";
    if (table.status === "booked" || bookedTableNumbers.includes(table.tableNumber)) return "border-[#EF4444]/60 bg-[#EF4444]/10 text-[#EF4444] cursor-not-allowed opacity-75";
    if (table.status === "unavailable") return "border-neutral-700 bg-neutral-800/40 text-neutral-500 cursor-not-allowed opacity-50";
    // Available
    return "border-[#22C55E] bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/20 hover:scale-105 cursor-pointer shadow-[0_0_12px_rgba(34,197,94,0.15)]";
  };

  return (
    <div className="space-y-6">
      {/* Legend Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg bg-[#151515] border border-white/10 text-xs">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]" />
            <span className="text-white/80 font-medium">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#D9A441] shadow-[0_0_8px_#D9A441]" />
            <span className="text-white/80 font-medium">Selected</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#EF4444]" />
            <span className="text-white/80 font-medium">Booked</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-neutral-600" />
            <span className="text-white/80 font-medium">Unavailable</span>
          </div>
        </div>
        <div className="text-[#A8A29E] text-[11px]">Tap a table to select it</div>
      </div>

      {/* Main Floor Plan Canvas Container */}
      <div className="relative w-full rounded-2xl border border-white/10 bg-[#151515] p-6 md:p-8 overflow-hidden shadow-2xl">
        {/* Top Architectural Banner: WINDOW SIDE & CITY PANORAMA */}
        <div className="relative mb-8 overflow-hidden rounded-xl border border-[#D9A441]/40">
          <div className="absolute inset-0 bg-gradient-to-r from-[#D9A441]/25 via-[#FF6B35]/15 to-[#D9A441]/25" />
          {/* Window pane dividers */}
          <div className="absolute inset-y-0 left-0 w-full flex justify-between opacity-40 pointer-events-none">
            {[0, 1, 2, 3].map((n) => (
              <span key={n} className="w-px h-full bg-[#D9A441]/40" />
            ))}
          </div>
          <div className="absolute inset-0 bg-[#0B0B0B]/40 pointer-events-none" />
          <div className="relative px-5 py-4 flex flex-col md:flex-row items-center justify-between gap-2">
            <span className="hidden md:block w-14 h-px bg-gradient-to-r from-transparent to-[#D9A441]" />
            <div className="flex items-center gap-3 text-center">
              <span className="text-2xl leading-none">🌆</span>
              <div>
                <p className="tracking-[0.3em] uppercase text-sm font-bold text-[#D9A441] glow-soft">WINDOW SIDE & CITY PANORAMA</p>
                <p className="text-[9px] text-[#A8A29E] uppercase tracking-widest mt-0.5">
                  Floor-to-ceiling views • Premium window seating
                </p>
              </div>
              <span className="text-2xl leading-none">🪟</span>
            </div>
            <span className="hidden md:block w-14 h-px bg-gradient-to-l from-transparent to-[#D9A441]" />
          </div>
        </div>

        {/* Floor Grid Layout */}
        {tables.length === 0 ? (
          <p className="text-center text-[10px] text-[#6B6560] py-10">No tables available for this time slot</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-3 justify-items-center">
            {tables.map((table) => {
              const isSelected = selectedTable?.id === table.id;
              const isDisabled = table.status !== "available" || bookedTableNumbers.includes(table.tableNumber);

              return (
                <div
                  key={table.id}
                  onClick={() => {
                    if (!isDisabled) onSelectTable(table);
                  }}
                  className={`group relative flex flex-col items-center justify-center w-24 h-24 rounded-2xl border-2 transition-all duration-300 ${getStatusColor(
                    table,
                    isSelected
                  )}`}
                >
                  {/* Table Number & Capacity */}
                  <div className="text-center font-bold text-sm leading-none flex items-center justify-center gap-1">
                    <span>{table.tableNumber}</span>
                    {isSelected && <Check size={14} className="text-[#D9A441]" />}
                  </div>
                  <div className="text-[10px] mt-1 tracking-wider uppercase font-medium flex items-center gap-1 opacity-90">
                    <Users size={11} />
                    <span>{table.capacity} Seats</span>
                  </div>
                  <div className="text-[9px] opacity-75 mt-0.5 font-sans font-light truncate max-w-[80px]">
                    {table.location.split(" ")[0]}
                  </div>

                  {/* Visual Chairs Surrounding Table */}
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-1.5 rounded-t bg-current opacity-60" />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-1.5 rounded-b bg-current opacity-60" />
                  {table.capacity >= 4 && (
                    <>
                      <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-1.5 h-4 rounded-l bg-current opacity-60" />
                      <div className="absolute top-1/2 -right-2 -translate-y-1/2 w-1.5 h-4 rounded-r bg-current opacity-60" />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Architectural Banner: ENTRANCE */}
        <div className="w-full py-2.5 mt-8 rounded-lg bg-white/5 border border-white/10 text-center tracking-[0.3em] uppercase text-[11px] font-semibold text-[#A8A29E] flex items-center justify-center gap-3">
          <span className="w-8 h-[1px] bg-white/20" />
          🚪 MAIN ENTRANCE & RECEPTION
          <span className="w-8 h-[1px] bg-white/20" />
        </div>
      </div>

      {/* Selected Table Details Card */}
      {selectedTable ? (
        <div className="p-6 rounded-xl border border-[#D9A441]/40 bg-gradient-to-r from-[#D9A441]/15 via-[#151515] to-[#151515] shadow-xl animate-fade-in flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#D9A441]" />
              <h4 className="font-display font-bold text-lg text-[#F5EBDD]">
                Selected Table: {selectedTable.tableNumber} ({selectedTable.location})
              </h4>
            </div>
            <p className="text-xs text-[#A8A29E]">
              Capacity: <span className="text-[#F5EBDD] font-semibold">{selectedTable.capacity} Guests</span> • Features:{" "}
              <span className="text-[#D9A441]">{selectedTable.features}</span>
            </p>
          </div>
          <div className="px-4 py-2 rounded-full bg-[#D9A441] text-[#0B0B0B] font-bold text-xs tracking-wider uppercase flex items-center gap-1.5 shadow-lg shrink-0">
            <Check size={14} />
            Table Confirmed
          </div>
        </div>
      ) : (
        <div className="p-4 text-center text-xs text-[#A8A29E] bg-[#151515] rounded-xl border border-white/5">
          Please click on an available table (Green outline) to view specs and confirm your seating preference.
        </div>
      )}
    </div>
  );
}

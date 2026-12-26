"use client";

import { useState } from "react";
import Image from "next/image";

type Position = "GK" | "DEF" | "MID" | "FWD";
type Player = {
    name: string;
    fullName: string;
    number: number | null;
    position: Position;
};

type SquadEntry = [number: number | null, fullName: string, shortName: string];

function makeSquadGroup(position: Position, entries: SquadEntry[]): Player[] {
    return entries.map(([number, fullName, name]) => ({
        number,
        fullName,
        name,
        position,
    }));
}

const squad: Record<Position, Player[]> = {
    GK: makeSquadGroup("GK", [
        [1, "David Raya", "Raya"],
        [13, "Kepa Arrizabalaga", "Kepa"],
        [30, "Illan Meslier", "Meslier"],
        [55, "Jack Porter", "Porter"],
    ]),
    DEF: makeSquadGroup("DEF", [
        [2, "William Saliba", "Saliba"],
        [3, "Cristhian Mosquera", "Mosquera"],
        [4, "Ben White", "White"],
        [5, "Piero Hincapié", "Hincapié"],
        [6, "Gabriel Magalhães", "Gabriel"],
        [12, "Jurriën Timber", "Timber"],
        [15, "Ezri Konsa", "Konsa"],
        [33, "Riccardo Calafiori", "Calafiori"],
        [49, "Myles Lewis-Skelly", "Lewis-Skelly"],
        [60, "Marcell Washington", "Washington"],
        [89, "Marli Salmon", "Salmon"],
        [null, "Josh Ogunnaike", "Ogunnaike"],
    ]),
    MID: makeSquadGroup("MID", [
        [8, "Martin Ødegaard", "Ødegaard"],
        [10, "Eberechi Eze", "Eze"],
        [23, "Mikel Merino", "Merino"],
        [36, "Martín Zubimendi", "Zubimendi"],
        [39, "Bruno Guimarães", "Guimarães"],
        [41, "Declan Rice", "Rice"],
        [44, "Ife Ibrahim", "Ibrahim"],
        [45, "Theo Julienne", "Julienne"],
        [74, "Maalik Hashi", "Hashi"],
    ]),
    FWD: makeSquadGroup("FWD", [
        [7, "Bukayo Saka", "Saka"],
        [14, "Viktor Gyökeres", "Gyökeres"],
        [17, "Christos Tzolis", "Tzolis"],
        [20, "Noni Madueke", "Madueke"],
        [29, "Kai Havertz", "Havertz"],
        [43, "Andre Harriman-Annous", "Harriman-Annous"],
        [53, "Ceadach O’Neill", "O’Neill"],
        [56, "Max Dowman", "Dowman"],
    ]),
};

const groups: Record<Position, string> = {
    GK: "Goalkeepers",
    DEF: "Defenders",
    MID: "Midfielders",
    FWD: "Forwards",
};

const formations = {
    "4-3-3": [[3, "FWD"], [3, "MID"], [4, "DEF"], [1, "GK"]],
    "4-2-3-1": [[1, "FWD"], [3, "MID"], [2, "MID"], [4, "DEF"], [1, "GK"]],
    "3-4-3": [[3, "FWD"], [4, "MID"], [3, "DEF"], [1, "GK"]],
    "3-5-2": [[2, "FWD"], [5, "MID"], [3, "DEF"], [1, "GK"]],
    "5-3-2": [[2, "FWD"], [3, "MID"], [5, "DEF"], [1, "GK"]],
    "4-4-2": [[2, "FWD"], [4, "MID"], [4, "DEF"], [1, "GK"]],
} as const;

type Formation = keyof typeof formations;
type Lineup = { slots: (Player | null)[]; unplaced: Player[] };

function placePlayers(players: Player[], formation: Formation): Lineup {
    const remaining = [...players];

    const slots = formations[formation].flatMap(([count, position]) =>
        Array.from({ length: count }, () => {
            const index = remaining.findIndex((player) => player.position === position);
            return index === -1 ? null : remaining.splice(index, 1)[0];
        }),
    );

    return { slots, unplaced: remaining };
}

export default function PredictPage() {
    const [view, setView] = useState<"squad" | "pitch">("squad");
    const [formation, setFormation] = useState<Formation>("4-3-3");
    const [lineup, setLineup] = useState(() => placePlayers([], "4-3-3"));
    const [moving, setMoving] = useState<string | null>(null);
    const [pickMode, setPickMode] = useState<"xi" | "subs">("xi");
    const [subs, setSubs] = useState<Player[]>([]);

    const selected = [
        ...lineup.slots.filter((player): player is Player => player !== null),
        ...lineup.unplaced,
    ];

    function togglePlayer(player: Player) {
        if (selected.some((pick) => pick.name === player.name)) {
            setLineup({
                slots: lineup.slots.map((pick) =>
                    pick?.name === player.name ? null : pick,
                ),
                unplaced: lineup.unplaced.filter((pick) => pick.name !== player.name),
            });
            setMoving(null);
            return;
        }

        if (selected.length >= 11) return;

        const positions = formations[formation].flatMap(([count, position]) =>
            Array.from({ length: count }, () => position),
        );

        const index = lineup.slots.findIndex(
            (pick, slot) => pick === null && positions[slot] === player.position,
        );

        setLineup({
            slots: lineup.slots.map((pick, slot) => (slot === index ? player : pick)),
            unplaced: index === -1 ? [...lineup.unplaced, player] : lineup.unplaced,
        });
    }

    function handleSquadPick(player: Player) {
        const inXI = selected.some((pick) => pick.name === player.name);
        const inSubs = subs.some((pick) => pick.name === player.name);

        if (pickMode === "xi") {
            if (!inSubs) togglePlayer(player);
            return;
        }

        if (inXI) return;

        setSubs((current) => {
            if (current.some((pick) => pick.name === player.name)) {
                return current.filter((pick) => pick.name !== player.name);
            }

            return current.length < 3 ? [...current, player] : current;
        });
    }

    function tapSlot(index: number) {
        const target = lineup.slots[index];

        if (!moving || moving === target?.name) {
            setMoving(moving === target?.name ? null : target?.name ?? null);
            return;
        }

        const player = selected.find((pick) => pick.name === moving);
        if (!player) return;

        const source = lineup.slots.findIndex((pick) => pick?.name === moving);
        const slots = [...lineup.slots];
        slots[index] = player;

        let unplaced = lineup.unplaced;
        if (source >= 0) {
            slots[source] = target;
        } else {
            unplaced = unplaced.filter((pick) => pick.name !== moving);
            if (target) unplaced = [...unplaced, target];
        }

        setLineup({ slots, unplaced });
        setMoving(null);
    }

    return (
        <main className="mx-auto max-w-5xl px-4 py-8 text-white">
            <p className="text-sm text-white/65">Arsenal vs Chelsea · Sample fixture</p>
            <h1 className="mt-1 text-4xl">Pick your XI</h1>

            <div className="mt-5 grid grid-cols-2 border border-white/20 md:hidden">
                <button
                    type="button"
                    aria-pressed={view === "squad"}
                    onClick={() => setView("squad")}
                    className="px-3 py-3 aria-pressed:bg-[#ae1830]"
                >
                    Squad
                </button>
                <button
                    type="button"
                    aria-pressed={view === "pitch"}
                    onClick={() => setView("pitch")}
                    className="px-3 py-3 aria-pressed:bg-[#ae1830]"
                >
                    My XI · {selected.length}/11
                </button>
            </div>

            <div className="mt-5 grid items-start gap-6 md:grid-cols-2">
                <section className={view === "pitch" ? "hidden md:block" : ""}>
                    <h2 className="mb-3 text-xl">
                        {pickMode === "subs" ? "Pick three substitutes" : "Pick your starting XI"}
                    </h2>

                    <div className="mb-3 grid grid-cols-2 border border-white/20">
                        <button
                            type="button"
                            aria-pressed={pickMode === "xi"}
                            onClick={() => setPickMode("xi")}
                            className="px-3 py-2 aria-pressed:bg-[#ae1830]"
                        >
                            Starting XI · {selected.length}/11
                        </button>

                        <button
                            type="button"
                            aria-pressed={pickMode === "subs"}
                            onClick={() => setPickMode("subs")}
                            className="px-3 py-2 aria-pressed:bg-[#ae1830]"
                        >
                            Subs · {subs.length}/3
                        </button>
                    </div>

                    {(Object.keys(groups) as Position[]).map((position) => (
                        <details key={position} className="border-t border-white/20">
                            <summary className="cursor-pointer py-3">{groups[position]}</summary>

                            <div className="mb-3 grid gap-2">
                                {squad[position].map((player) => {
                                    const inXI = selected.some((pick) => pick.name === player.name);
                                    const inSubs = subs.some((pick) => pick.name === player.name);
                                    const picked = pickMode === "subs" ? inSubs : inXI;

                                    const unavailable =
                                        pickMode === "subs"
                                            ? inXI || (!inSubs && subs.length >= 3)
                                            : inSubs || (!inXI && selected.length >= 11);

                                    return (
                                        <button
                                            key={player.name}
                                            type="button"
                                            aria-pressed={picked}
                                            disabled={unavailable}
                                            onClick={() => handleSquadPick(player)}
                                            className="flex min-h-12 items-center justify-between gap-3 rounded bg-white/5 px-4 py-2 text-left aria-pressed:bg-[#ae1830] disabled:opacity-40"
                                        >
                                            <span className="flex min-w-0 items-center gap-3">
                                                <span className="w-7 shrink-0 tabular-nums text-white/75">
                                                    {player.number ?? "—"}
                                                </span>
                                                <span>{player.fullName}</span>
                                            </span>

                                            <span aria-hidden="true">{picked ? "✓" : "+"}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </details>
                    ))}

                  <section className="mt-5 flex min-h-32 overflow-hidden rounded-md border border-white/15 bg-[#29131a]">
  <div className="flex min-w-0 flex-1 flex-col justify-center p-4">
    <p className="text-sm text-white/70">Manager</p>
    <h3 className="mt-1 text-2xl">Mikel Arteta</h3>
    <p className="mt-1 text-sm text-white/70">First-team manager</p>

    <p className="mt-3 text-xs text-white/70">
      <a
        href="https://commons.wikimedia.org/wiki/File:Mikel_Arteta_2021_(cropped).png"
        className="underline"
      >
        Photo: Prime Video AU &amp; NZ
      </a>
      {" · "}
      <a href="https://creativecommons.org/licenses/by/3.0/" className="underline">
        CC BY 3.0
      </a>
      {" · Cropped for display"}
    </p>
  </div>

  <div className="relative w-28 shrink-0 sm:w-36">
    <Image
      src="/arsenal/arteta.png"
      alt="Mikel Arteta"
      fill
      sizes="(min-width: 640px) 144px, 112px"
      className="object-cover object-top"
    />
  </div>
</section>
                </section>

                <section
                    className={`rounded-lg bg-[#fffaf7] p-3 text-[#211016] sm:p-5 ${view === "squad" ? "hidden md:block" : ""
                        }`}
                >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-xl">My XI · {selected.length}/11</h2>

                        <label className="flex items-center gap-2 text-sm">
                            Formation
                            <select
                                value={formation}
                                onChange={(event) => {
                                    const next = event.target.value as Formation;
                                    setFormation(next);
                                    setLineup(placePlayers(selected, next));
                                    setMoving(null);
                                }}
                                className="rounded border border-[#d4c8c5] bg-white px-2 py-2"
                            >
                                {Object.keys(formations).map((option) => (
                                    <option key={option}>{option}</option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <p className="mt-3 text-sm text-[#604c51]">
                        {moving
                            ? `${moving} selected. Tap a pitch spot to move or swap.`
                            : "Tap a player, then another spot to move or swap."}
                    </p>

                    <div className="relative mt-3 overflow-hidden border border-[#d4c8c5] bg-[#eee6dc]">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3 border border-white"
                        >
                            <div className="absolute inset-x-0 top-1/2 border-t border-white" />
                            <div className="absolute left-1/2 top-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white" />
                            <div className="absolute left-1/4 top-0 h-12 w-1/2 border-x border-b border-white" />
                            <div className="absolute bottom-0 left-1/4 h-12 w-1/2 border-x border-t border-white" />
                        </div>

                        <div className="relative flex min-h-[380px] flex-col justify-evenly gap-2 px-2 py-4">
                            {formations[formation].map(([count, position], row) => {
                                const offset = formations[formation]
                                    .slice(0, row)
                                    .reduce((total, [size]) => total + size, 0);

                                return (
                                    <div key={row} className="flex justify-center gap-1 sm:gap-2">
                                        {Array.from({ length: count }, (_, column) => {
                                            const index = offset + column;
                                            const player = lineup.slots[index];

                                            return (
                                                <button
                                                    key={index}
                                                    type="button"
                                                    aria-pressed={player !== null && player.name === moving}
                                                    aria-label={player?.name ?? `Empty ${position} spot ${index + 1}`}
                                                    onClick={() => tapSlot(index)}
                                                    className="min-h-11 min-w-0 flex-1 max-w-24 break-words rounded border border-[#ae1830]/40 bg-[#fffaf7] px-1 py-2 text-xs text-[#8e1226] aria-pressed:bg-[#ae1830] aria-pressed:text-white"
                                                >
                                                    {player?.name ?? position}
                                                </button>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {lineup.unplaced.length > 0 && (
                        <div className="mt-4">
                            <h3 className="text-sm">Players to place</h3>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {lineup.unplaced.map((player) => (
                                    <button
                                        key={player.name}
                                        type="button"
                                        aria-pressed={moving === player.name}
                                        onClick={() =>
                                            setMoving((current) => current === player.name ? null : player.name)
                                        }
                                        className="rounded border border-[#ae1830] px-3 py-2 text-sm aria-pressed:bg-[#ae1830] aria-pressed:text-white"
                                    >
                                        {player.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
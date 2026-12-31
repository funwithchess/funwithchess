import type { ReactElement } from "react";
import { useEffect, useRef, useState } from "react";
import { prefersStill } from "../motion/engine.ts";
import { Piece } from "./drawing.tsx";

/** A closed knight's tour of the outer squares of a 3 x 3 board: column, row. */
const TOUR = [
  [0, 0],
  [1, 2],
  [2, 0],
  [0, 1],
  [2, 2],
  [1, 0],
  [0, 2],
  [2, 1],
] as const;
const TRAIL = [1, 0.45, 0.2];
const HOP_EVERY = 750;

const squareAt = (step: number): (typeof TOUR)[number] => TOUR[step % TOUR.length] ?? TOUR[0];

/** The first load: a knight that keeps going until the games arrive. */
export function KnightTour(): ReactElement {
  const [step, setStep] = useState(0);
  const knight = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((current) => (current + 1) % TOUR.length);
    }, HOP_EVERY);
    return () => {
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (prefersStill()) {
      return;
    }
    const [fromX, fromY] = squareAt(step + TOUR.length - 1);
    const [x, y] = squareAt(step);
    const at = (column: number, row: number, lift = 0): string =>
      `translate(${column * 100}%, ${row * 100 - lift}%)`;
    knight.current?.animate(
      [
        { transform: at(fromX, fromY) },
        { transform: `${at((fromX + x) / 2, (fromY + y) / 2, 20)} scale(1.08)` },
        { transform: at(x, y) },
      ],
      { duration: 340, easing: "ease-in-out" },
    );
  }, [step]);

  const [x, y] = squareAt(step);
  return (
    <div aria-hidden className="relative size-45 overflow-hidden rounded-lg">
      <div className="grid size-full grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => {
          const visited = TOUR.findIndex(([column, row]) => row * 3 + column === i);
          const age = visited < 0 ? TRAIL.length : (step - visited + TOUR.length) % TOUR.length;
          return (
            <div className={i % 2 ? "bg-board-dark" : "bg-board-light"} key={i}>
              <div
                className="size-full bg-primary transition-opacity duration-300"
                style={{ opacity: TRAIL[age] ?? 0 }}
              />
            </div>
          );
        })}
      </div>
      <div
        className="absolute top-0 left-0 size-1/3"
        ref={knight}
        style={{ transform: `translate(${x * 100}%, ${y * 100}%)` }}
      >
        <Piece className="size-full" color="b" type="n" />
      </div>
    </div>
  );
}

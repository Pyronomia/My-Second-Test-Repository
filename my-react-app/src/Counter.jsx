// updater function = A function passed as an argument to setState() usually ex. setYear(year +1). Allows for safe updates based on the previous state. Used with multiple state updates and asynchronous functions. Good practice to use updater functions

import React, { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  const increment = () => {
    // Uses the CURRENT state to calculate the NEXT state
    // set functions do not trigger an update
    // React batches together state updatees for performing reasons
    // NEXT state becomes the CURRENT state after an update.

    // setCount(count + 1);
    // setCount(count + 1);
    // Batches together then UPDATES

    setCount((c) => c + 1);
    // setCount((c) => c + 1);
    // setCount((c) => c + 1);

    // Takes the PENDING state to calcuate the NEXT state
    // React puts your updater function in a queue(waiting in line)
    // During the next render, it will call them in the same order
  };

  const decrement = () => {
    setCount((c) => c - 1);
  };
  const reset = () => {
    setCount(0);
  };

  const btnClass =
    "w-37.5 h-12.5 text-[1em] font-bold mx-1.25 my-0 bg-cyan-500 text-white border-none rounded-[5px] cursor-pointer hover:bg-cyan-400";

  return (
    <div className="text-center font-[Arial]">
      <p className="text-5xl mt-0 mb-12.5">{count}</p>
      <button className={btnClass} onClick={decrement}>
        Decrement
      </button>
      <button className={btnClass} onClick={reset}>
        Reset
      </button>
      <button className={btnClass} onClick={increment}>
        Increment
      </button>
    </div>
  );
}
export default Counter;

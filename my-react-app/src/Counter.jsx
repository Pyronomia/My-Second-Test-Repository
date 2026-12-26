import React, { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  const increment = () => {
    setCount(count + 1);
  };

  const decrement = () => {
    setCount(count - 1);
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

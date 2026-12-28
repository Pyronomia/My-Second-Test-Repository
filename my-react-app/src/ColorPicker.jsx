import React, { useState } from "react";

function ColorPicker() {
  const [color, setColor] = useState("#FFFFFF");

  function handleColorChange(e) {
    setColor(e.target.value);
  }

  return (
    <div className="**:font-[Arial] flex flex-col items-center">
      <h1 className="m-12.5 text-[3rem]">Color Picker</h1>
      <div
        className="w-75 h-75 flex justify-center items-center border-[5px] border-gray-400 rounded-3xl mb-6 transition duration-[0.25s] ease"
        style={{ backgroundColor: color }}
      >
        <p className="text-gray-600 text-[2rem] text-center">
          Selected Color: {color}
        </p>
      </div>
      <label className="text-[1.5rem] font-bold mb-2.5">Select a Color</label>
      <input
        className="w-18.75 h-12 p-1.25 rounded-[10px] border-[3px] border-gray-400"
        type="color"
        value={color}
        onChange={handleColorChange}
      />
    </div>
  );
}
export default ColorPicker;

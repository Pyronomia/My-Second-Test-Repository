function Button() {
  const handleClick = () => {
    console.log("HELLO!");
  };

  const handleClick2 = (name) => {
    console.log(`${name} stop clicking me`);
  };
  return (
    <button
      className="button bg-[hsl(200_100%_50%)] text-white py-2.5 px-5 rounded-sm border-none cursor-pointer"
      onClick={() => handleClick2("Sinmi")}
    >
      Click me
    </button>
  );
}

export default Button;

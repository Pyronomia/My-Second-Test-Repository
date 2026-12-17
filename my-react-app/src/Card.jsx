import profilePic from "./assets/profile.jpg";

function Card() {
  return (
    <div className="card border border-[hsl(0_0%_80%)] rounded-sm shadow-[5px_5px_5px] shadow-[hsl(0_0%_0%)] p-4 m-3 text-center inline-block max-w-62.5">
      <img
        className="max-w-[60%] h-auto rounded-full  m-auto mb-2.5"
        src={profilePic}
        alt="profile picture"
      ></img>
      <h2 className="font-[Arial] m-0 [text-hsl(0_0%_20%)]">Sinmi</h2>
      <p className="font-[Arial] text-[hsl(0_0%_40%)]">
        I am a software engineer and play minecraft
      </p>
    </div>
  );
}

export default Card;

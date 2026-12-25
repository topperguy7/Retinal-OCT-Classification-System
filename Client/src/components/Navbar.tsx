type navbarProps = {
  about: boolean;
  onToggleAbout: () => void;
  onGoHome: () => void;
};

export default function Navbar({
  about,
  onToggleAbout,
  onGoHome
} : navbarProps) {

  return(
    <div className="flex justify-between bg-green-300 p-4">
      <h1 
      className="text-xl lg:text-4xl font-semibold cursor-pointer"
      onClick={onGoHome}
      >CLIMRET</h1>
      <h1 
      className="lg:text-2xl underline cursor-pointer active:text-blue-400 hover:text-blue-400"
      onClick={onToggleAbout}
      >{about ? "Home" : "About"}</h1>
    </div>
  )
}
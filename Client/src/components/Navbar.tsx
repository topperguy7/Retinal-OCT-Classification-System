export default function Navbar() {

  return(
    <div className="flex justify-between bg-green-300 p-4">
      <h1 className="text-xl lg:text-4xl font-semibold">CLIMRET</h1>
      <h1 className="lg:text-2xl underline cursor-pointer active:text-blue-400">About</h1>
    </div>
  )
}
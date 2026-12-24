import { useState } from "react";
import Navbar from "./components/Navbar"
import Body from "./components/Body"
import About from "./components/About"

export default function App() {
  const [about, setAbout] = useState(false);

  return (
    <>
      <Navbar
        about = {about}
        onToggleAbout={() => setAbout((prev) => !prev)}
        onGoHome = {() => setAbout(false)} 
      />
      {about ? <About/> : <Body/>}
    </>
  )
}
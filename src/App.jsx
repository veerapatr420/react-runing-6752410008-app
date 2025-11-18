import {BrowserRouter, Route, Routes, Link} from "react-router-dom";
import Home from "./pages/home.jsx";
import CreateMyRun from "./pages/createmyrun.jsx";
import ShowAllMyRun from "./pages/showallmyrun.jsx";
import UpdateMyRun from "./pages/updatemyrun.jsx";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/createmyrun" element={<CreateMyRun />} />
        <Route path="/showallmyrun" element={<ShowAllMyRun />} />
        <Route path="/updatemyrun" element={<UpdateMyRun />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

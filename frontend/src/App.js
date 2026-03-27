import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./pages/Dashboard";
import { Chat } from "./pages/Chat";
import { Predict } from "./pages/Predict";
import { History } from "./pages/History";
import { Settings } from "./pages/Settings";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <div className="App flex">
      <BrowserRouter>
        <Sidebar />
        <div className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/predict" element={<Predict />} />
            <Route path="/history" element={<History />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;
